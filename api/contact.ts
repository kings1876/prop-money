import process from 'node:process';
import nodemailer from 'nodemailer';

// POST /api/contact — one handler for every form on the site: blog quote requests, the contact page
// and checkout invoice requests. Sends a branded light HTML email to the shop inbox over SMTP.
// Env (Vercel → Settings → Environment Variables): SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS,
// optional SMTP_FROM, and optional ORDER_EMAIL / CONTACT_EMAIL destinations.
// Unconfigured → 503 {sent:false}; the form then shows the shop email address instead.

const SHOP_EMAIL = 'orders@australiapropmoney.com';
const FORMS = ['quote', 'contact', 'invoice'] as const;
type FormName = (typeof FORMS)[number];

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

let transport: nodemailer.Transporter | null = null;
const getTransport = () => {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return null;
  const port = Number(SMTP_PORT || 465);
  transport ??= nodemailer.createTransport({ host: SMTP_HOST, port, secure: port === 465, auth: { user: SMTP_USER, pass: SMTP_PASS } });
  return transport;
};

// Light email shell: white body, dark brand header band, brand colour as accent only.
const emailHtml = (title: string, fields: [string, string][]) => `<!doctype html>
<html><body style="margin:0;background:#f4f4f5;font-family:Arial,Helvetica,sans-serif;color:#18181b">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:10px;overflow:hidden;border:1px solid #e4e4e7">
<tr><td style="background:#17191c;padding:18px 24px;color:#ffffff;font-size:16px;font-weight:bold">Australia Prop Money <span style="color:#c87d55">· ${escapeHtml(title)}</span></td></tr>
<tr><td style="padding:20px 24px">
${fields
  .map(
    ([k, v]) =>
      `<p style="margin:0 0 4px;font-size:12px;color:#71717a;text-transform:uppercase;letter-spacing:.04em">${escapeHtml(k)}</p><p style="margin:0 0 14px;font-size:14px;line-height:1.5;white-space:pre-wrap">${escapeHtml(v)}</p>`
  )
  .join('\n')}
</td></tr></table></td></tr></table></body></html>`;

export async function POST(request: Request) {
  let body: { formName?: string; subject?: string; fields?: Record<string, unknown>; website?: string };
  try {
    body = await request.json();
  } catch {
    return json(400, { sent: false, error: 'Invalid JSON' });
  }

  // Honeypot: bots fill the hidden "website" field; pretend success and drop it.
  if (body.website) return json(200, { sent: true });

  const formName = FORMS.includes(body.formName as FormName) ? (body.formName as FormName) : null;
  if (!formName) return json(400, { sent: false, error: 'Unknown form' });

  const fields = Object.entries(body.fields ?? {})
    .filter(([, v]) => typeof v === 'string' && v.trim())
    .slice(0, 30)
    .map(([k, v]) => [k.slice(0, 60).replace(/_/g, ' '), (v as string).slice(0, 5000)] as [string, string]);
  const email = String(body.fields?.email ?? body.fields?.customer_email ?? '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json(400, { sent: false, error: 'A valid email is required' });

  const mailer = getTransport();
  if (!mailer) return json(503, { sent: false, reason: 'not-configured' });

  const to = formName === 'contact' ? process.env.CONTACT_EMAIL || process.env.ORDER_EMAIL || SHOP_EMAIL : process.env.ORDER_EMAIL || SHOP_EMAIL;
  const subject = String(body.subject || `New ${formName} request`).replace(/[\r\n]+/g, ' ').slice(0, 200);
  try {
    await mailer.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      replyTo: email,
      subject,
      text: fields.map(([k, v]) => `${k}: ${v}`).join('\n'),
      html: emailHtml(subject, fields)
    });
    return json(200, { sent: true });
  } catch (err) {
    console.error('contact form send failed', err);
    return json(502, { sent: false, reason: 'send-failed' });
  }
}
