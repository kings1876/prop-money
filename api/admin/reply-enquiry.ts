import { json, checkAdminPasscode, clip } from '../_lib/http.js';
import { getEnquiry, markEnquiryReplied } from '../_lib/store.js';
import { sendMail, shopInbox, enquiryReplyEmail } from '../_lib/mail.js';

// POST /api/admin/reply-enquiry { id, message } → emails the reply and marks the enquiry replied.
export async function POST(request: Request) {
  const denied = checkAdminPasscode(request);
  if (denied) return denied;
  const body = await request.json().catch(() => ({}));
  const enquiry = await getEnquiry(clip(body.id, 40));
  if (!enquiry) return json(404, { ok: false, error: 'Enquiry not found' });
  const message = clip(body.message, 8000);
  if (!message) return json(400, { ok: false, error: 'Write a reply first' });

  const mail = await sendMail({ to: enquiry.email, replyTo: shopInbox('contact'), ...enquiryReplyEmail(enquiry.name, enquiry.message, message) });
  if (!mail.sent) return json(503, { ok: false, error: 'Email is not set up (SMTP), or sending failed. Nothing was sent.' });
  await markEnquiryReplied(enquiry.id);
  return json(200, { ok: true });
}
