import { json, clip } from '../_lib/http.js';
import { getOrder } from '../_lib/store.js';
import { paymentMethodParts, paymentTermsLines, ORDER_NUMBER_PATTERN } from '../../src/lib/order.js';

// GET /api/order/payment-details?id=REF — public; the order number is the access token (as in the
// emailed link). Returns only what the customer's payment-details email already contained.
export async function GET(request: Request) {
  const id = clip(new URL(request.url).searchParams.get('id'), 20);
  if (!ORDER_NUMBER_PATTERN.test(id)) return json(400, { error: 'invalid-id' });
  const order = await getOrder(id);
  if (!order) return json(404, { error: 'not-found' });
  if (!order.paymentDetails) return json(200, { orderNumber: id, ready: false });
  const parts = paymentMethodParts(order.paymentDetails.methodId, order.amountDue, order.orderNumber);
  return json(200, {
    orderNumber: id,
    ready: true,
    amountDue: order.amountDue,
    method: parts.label,
    opening: parts.opening,
    closing: parts.closing,
    fields: order.paymentDetails.fields,
    terms: paymentTermsLines(order.orderNumber),
    paymentConfirmed: order.status === 'payment-confirmed'
  });
}
