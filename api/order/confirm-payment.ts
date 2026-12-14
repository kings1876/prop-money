import { json, clip } from '../_lib/http.js';
import { getOrder, markPaymentConfirmed } from '../_lib/store.js';
import { sendMail, shopInbox, paymentConfirmationEmail } from '../_lib/mail.js';
import { ORDER_NUMBER_PATTERN } from '../../src/lib/order.js';

const MAX_BYTES = 4 * 1024 * 1024; // under Vercel's 4.5MB request limit
const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'application/pdf'];

// POST /api/order/confirm-payment (multipart: id, file, note) — public. Emails the shop the
// screenshot and marks the order payment-confirmed. Returns nothing about the order.
export async function POST(request: Request) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json(400, { ok: false, error: 'Invalid upload' });
  }
  const id = clip(form.get('id'), 20);
  const file = form.get('file');
  if (!ORDER_NUMBER_PATTERN.test(id)) return json(400, { ok: false, error: 'Invalid order number' });
  if (!(file instanceof File) || file.size === 0) return json(400, { ok: false, error: 'Choose a screenshot or PDF of your payment' });
  if (file.size > MAX_BYTES) return json(400, { ok: false, error: 'That file is over 4MB. Please upload a smaller screenshot.' });
  if (!TYPES.includes(file.type)) return json(400, { ok: false, error: 'Upload a JPG, PNG, WebP, HEIC or PDF file' });

  const order = await getOrder(id);
  if (!order) return json(404, { ok: false, error: 'We could not find that order number' });

  const mail = await sendMail({
    to: shopInbox('order'),
    replyTo: order.customerEmail,
    ...paymentConfirmationEmail(order, clip(form.get('note'), 1000)),
    attachments: [{ filename: `${id}-payment${file.name.match(/\.[a-z0-9]+$/i)?.[0] ?? ''}`, content: Buffer.from(await file.arrayBuffer()), contentType: file.type }]
  });
  if (!mail.sent) return json(503, { ok: false, error: 'We could not send your confirmation right now. Please reply to your payment email with the screenshot.' });
  await markPaymentConfirmed(id);
  return json(200, { ok: true });
}
