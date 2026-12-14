import { json, isEmail, clip } from './_lib/http.js';
import { saveOrder, saveEnquiry, isStoreConfigured } from './_lib/store.js';
import { sendMail, shopInbox, orderNotificationEmail, orderConfirmationEmail, enquiryNotificationEmail } from './_lib/mail.js';
import { priceCart, type CartLine } from './_lib/pricing.js';
import { CRYPTO_METHOD_IDS, DEFAULT_METHOD_ID } from '../src/config/reply.js';
import { ORDER_NUMBER_PATTERN, makeEnquiryId, findMethod, type StoredOrder, type StoredEnquiry, type EnquiryType } from '../src/lib/order.js';

// POST /api/contact — one handler for every form on the site:
//  - formName 'order':   checkout invoice orders (saved to the dashboard; shop notified; customer
//                        always gets a confirmation email, whatever the channel)
//  - formName 'quote':   blog / product quote requests
//  - formName 'contact': the contact page
// Saving (Upstash Redis) and emailing (SMTP) are each best-effort; the request succeeds if either
// worked, and returns 503 only when neither is set up, so the page can show the shop email instead.

interface Body {
  formName?: string;
  website?: string; // honeypot
  subject?: string;
  fields?: Record<string, unknown>;
  // order only
  orderNumber?: string;
  channel?: string;
  paymentMethodId?: string; // bank-transfer (invoice) or a crypto id from CRYPTO_METHOD_IDS
  items?: CartLine[];
  customer?: Record<string, unknown>;
  notes?: string;
}

export async function POST(request: Request) {
  let body: Body;
  try {
    body = await request.json();
  } catch {
    return json(400, { ok: false, error: 'Invalid request' });
  }
  if (body.website) return json(200, { ok: true }); // bots fill the hidden field: pretend success

  if (body.formName === 'order') return handleOrder(body);
  if (body.formName === 'quote' || body.formName === 'contact') return handleEnquiry(body.formName, body);
  return json(400, { ok: false, error: 'Unknown form' });
}

async function handleOrder(body: Body) {
  const c = body.customer ?? {};
  const orderNumber = clip(body.orderNumber, 20);
  if (!ORDER_NUMBER_PATTERN.test(orderNumber)) return json(400, { ok: false, error: 'Invalid order number' });
  if (!isEmail(c.email)) return json(400, { ok: false, error: 'A valid email is required' });
  if (!clip(c.fullName, 120) || !clip(c.address, 300)) return json(400, { ok: false, error: 'Name and address are required' });

  const methodId = CRYPTO_METHOD_IDS.includes(String(body.paymentMethodId)) ? String(body.paymentMethodId) : DEFAULT_METHOD_ID;
  const priced = priceCart(body.items ?? [], { crypto: methodId !== DEFAULT_METHOD_ID });
  if (!priced.ok) return json(400, { ok: false, error: priced.error });

  const order: StoredOrder = {
    orderNumber,
    customerName: clip(c.fullName, 120),
    customerEmail: clip(c.email, 200),
    customerPhone: clip(c.phone, 40),
    production: clip(c.production, 200) || undefined,
    address: `${clip(c.address, 200)}, ${clip(c.suburb, 80)} ${clip(c.state, 10)} ${clip(c.postcode, 10)}, Australia`,
    items: priced.lines,
    subtotal: priced.subtotal,
    discount: priced.discount || undefined,
    shipping: priced.shipping,
    amountDue: priced.total,
    paymentMethod: methodId === DEFAULT_METHOD_ID ? 'Production invoice (EFT)' : `Crypto: ${findMethod(methodId).label}`,
    paymentMethodId: methodId,
    notes: clip(body.notes, 2000) || undefined,
    status: 'pending',
    channel: body.channel === 'whatsapp' ? 'whatsapp' : 'email',
    createdAt: new Date().toISOString()
  };

  const saved = await saveOrder(order).catch((err) => (console.error('saveOrder failed', err), false));
  const notify = orderNotificationEmail(order);
  const confirm = orderConfirmationEmail(order); // sent on every channel, never skipped
  const [toShop, toCustomer] = await Promise.all([
    sendMail({ to: shopInbox('order'), replyTo: order.customerEmail, ...notify }),
    sendMail({ to: order.customerEmail, replyTo: shopInbox('order'), ...confirm })
  ]);
  if (!saved && !toShop.sent) return json(503, { ok: false, reason: 'not-configured' });
  return json(200, { ok: true, orderNumber, saved, emailed: toShop.sent, confirmationSent: toCustomer.sent });
}

async function handleEnquiry(type: EnquiryType, body: Body) {
  const f = body.fields ?? {};
  const email = clip(f.email ?? f.customer_email, 200);
  if (!isEmail(email)) return json(400, { ok: false, error: 'A valid email is required' });
  const name = clip(f.from_name ?? f.name, 120) || 'Website visitor';
  const message = clip(f.message ?? f.requirements, 5000);
  if (!message) return json(400, { ok: false, error: 'A message is required' });

  const skip = new Set(['email', 'customer_email', 'from_name', 'name', 'message', 'requirements', 'phone']);
  const meta = Object.fromEntries(
    Object.entries(f)
      .filter(([k, v]) => !skip.has(k) && typeof v === 'string' && v.trim() && v.trim() !== '-')
      .slice(0, 20)
      .map(([k, v]) => [k.replace(/_/g, ' ').slice(0, 60), clip(v, 500)])
  );
  const enquiry: StoredEnquiry = {
    id: makeEnquiryId(),
    type,
    name,
    email,
    phone: clip(f.phone, 40) || undefined,
    message,
    meta,
    status: 'new',
    createdAt: new Date().toISOString()
  };

  const saved = await saveEnquiry(enquiry).catch((err) => (console.error('saveEnquiry failed', err), false));
  const mail = await sendMail({ to: shopInbox('contact'), replyTo: email, ...enquiryNotificationEmail(enquiry) });
  if (!saved && !mail.sent) return json(503, { ok: false, reason: 'not-configured', store: isStoreConfigured() });
  return json(200, { ok: true, saved, emailed: mail.sent });
}
