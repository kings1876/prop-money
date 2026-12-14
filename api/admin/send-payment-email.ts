import { json, checkAdminPasscode, clip } from '../_lib/http.js';
import { getOrder, markOrderSent } from '../_lib/store.js';
import { sendMail, shopInbox, paymentDetailsEmail } from '../_lib/mail.js';
import { parsePaymentDetail, paymentMethodParts, findMethod } from '../../src/lib/order.js';

// POST /api/admin/send-payment-email { orderNumber, methodId, detail }
// `detail` is the pasted block of real payment details; it is split into fields, emailed to the
// customer, and stored on the order so the customer's copy page shows the same fields.
export async function POST(request: Request) {
  const denied = checkAdminPasscode(request);
  if (denied) return denied;
  const body = await request.json().catch(() => ({}));
  const order = await getOrder(clip(body.orderNumber, 20));
  if (!order) return json(404, { ok: false, error: 'Order not found' });
  const fields = parsePaymentDetail(clip(body.detail, 3000));
  if (!fields.length) return json(400, { ok: false, error: 'Paste the payment details first' });

  const method = findMethod(clip(body.methodId, 40));
  const parts = paymentMethodParts(method.id, order.amountDue, order.orderNumber);
  const mail = await sendMail({ to: order.customerEmail, replyTo: shopInbox('order'), ...paymentDetailsEmail(order, parts, fields) });
  if (!mail.sent) return json(503, { ok: false, error: 'Email is not set up (SMTP), or sending failed. Nothing was sent.' });
  await markOrderSent(order.orderNumber, { methodId: method.id, fields });
  return json(200, { ok: true });
}
