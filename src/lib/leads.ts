// Sends enquiry / quote forms to the shop inbox through Web3Forms (the same transport as checkout's
// invoice requests). Needs VITE_WEB3FORMS_KEY; without it nothing is sent and the caller shows the
// email address instead, so a lead is never silently dropped.
export const ORDERS_EMAIL = 'orders@australiapropmoney.com';

export const sendLead = async (subject: string, fields: Record<string, string>): Promise<{ sent: boolean }> => {
  const accessKey = import.meta.env.VITE_WEB3FORMS_KEY;
  if (!accessKey) return { sent: false };
  try {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: accessKey, subject, ...fields })
    });
    const data = await res.json().catch(() => ({}));
    return { sent: res.ok && data.success !== false };
  } catch {
    return { sent: false };
  }
};
