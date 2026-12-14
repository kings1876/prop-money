import { json, checkAdminPasscode } from '../_lib/http.js';
import { listOrders, getOrder, deleteOrder, isStoreConfigured } from '../_lib/store.js';
import { isMailConfigured } from '../_lib/mail.js';

// GET /api/admin/orders          → { orders, storeConfigured, mailConfigured }
// GET /api/admin/orders?id=REF   → { order }
// DELETE /api/admin/orders?id=REF
export async function GET(request: Request) {
  const denied = checkAdminPasscode(request);
  if (denied) return denied;
  const id = new URL(request.url).searchParams.get('id');
  if (id) {
    const order = await getOrder(id);
    return order ? json(200, { order }) : json(404, { error: 'not-found' });
  }
  return json(200, { orders: await listOrders(), storeConfigured: isStoreConfigured(), mailConfigured: isMailConfigured() });
}

export async function DELETE(request: Request) {
  const denied = checkAdminPasscode(request);
  if (denied) return denied;
  const id = new URL(request.url).searchParams.get('id');
  if (!id) return json(400, { error: 'id required' });
  await deleteOrder(id);
  return json(200, { ok: true });
}
