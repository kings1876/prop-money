// Sends enquiry / quote / invoice forms to the shop inbox through POST /api/contact (SMTP, see
// api/contact.ts). Until SMTP is configured in Vercel nothing is sent and the caller shows the
// email address instead, so a lead is never silently dropped.
export const ORDERS_EMAIL = 'orders@australiapropmoney.com';

export type FormName = 'quote' | 'contact' | 'invoice';

export const sendLead = async (formName: FormName, subject: string, fields: Record<string, string>): Promise<{ sent: boolean }> => {
  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ formName, subject, fields })
    });
    const data = await res.json().catch(() => ({}));
    return { sent: res.ok && data.sent === true };
  } catch {
    return { sent: false };
  }
};
