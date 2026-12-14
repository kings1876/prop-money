import { json, checkAdminPasscode } from '../_lib/http.js';
import { listEnquiries, getEnquiry, deleteEnquiry, isStoreConfigured } from '../_lib/store.js';

// GET /api/admin/enquiries          → { enquiries, storeConfigured }
// GET /api/admin/enquiries?id=ID    → { enquiry }
// DELETE /api/admin/enquiries?id=ID
export async function GET(request: Request) {
  const denied = checkAdminPasscode(request);
  if (denied) return denied;
  const id = new URL(request.url).searchParams.get('id');
  if (id) {
    const enquiry = await getEnquiry(id);
    return enquiry ? json(200, { enquiry }) : json(404, { error: 'not-found' });
  }
  return json(200, { enquiries: await listEnquiries(), storeConfigured: isStoreConfigured() });
}

export async function DELETE(request: Request) {
  const denied = checkAdminPasscode(request);
  if (denied) return denied;
  const id = new URL(request.url).searchParams.get('id');
  if (!id) return json(400, { error: 'id required' });
  await deleteEnquiry(id);
  return json(200, { ok: true });
}
