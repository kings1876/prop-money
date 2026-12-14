import process from 'node:process';
import nodemailer from 'nodemailer';
import { REPLY, SITE_NAME, SITE_DOMAIN } from '../../src/config/reply.js';
import { money, paymentTermsLines, type StoredOrder, type PaymentField } from '../../src/lib/order.js';

// ---------------------------------------------------------------- transport
// SMTP_HOST / SMTP_PORT / SMTP_USER / SMTP_PASS (+ optional SMTP_FROM) in Vercel. Unconfigured →
// sendMail returns { sent: false } and never throws, so callers degrade instead of crashing.
let transport: nodemailer.Transporter | null = null;
const getTransport = () => {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return null;
  const port = Number(SMTP_PORT || 465);
  transport ??= nodemailer.createTransport({ host: SMTP_HOST, port, secure: port === 465, auth: { user: SMTP_USER, pass: SMTP_PASS } });
  return transport;
};
export const isMailConfigured = () => getTransport() !== null;

export const shopInbox = (kind: 'order' | 'contact') =>
  (kind === 'contact' ? process.env.CONTACT_EMAIL || process.env.ORDER_EMAIL : process.env.ORDER_EMAIL) || REPLY.channels.email;

export interface Mail {
  to: string;
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
  attachments?: { filename: string; content: Buffer; contentType: string }[];
}

export const sendMail = async (mail: Mail): Promise<{ sent: boolean }> => {
  const t = getTransport();
  if (!t) return { sent: false };
  try {
    await t.sendMail({ from: `${SITE_NAME} <${process.env.SMTP_FROM || process.env.SMTP_USER}>`, ...mail, subject: mail.subject.replace(/[\r\n]+/g, ' ') });
    return { sent: true };
  } catch (err) {
    console.error('sendMail failed', err);
    return { sent: false };
  }
};

// ---------------------------------------------------------------- light email shell
// White card, dark brand header band, near-black text, brand colour as accent only. Never a dark
// body: Zoho/Gmail dark mode force-invert those.
const C = { page: '#F2F4F0', card: '#FFFFFF', ink: '#1B2320', soft: '#6A746E', faint: '#9AA39D', rule: '#E2E5DF' };
const ACCENT = REPLY.brand.primary;
const HEADER = REPLY.brand.headerDark;
const SITE_URL = `https://${SITE_DOMAIN}`;

export const escapeHtml = (s: unknown) =>
  String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const label = (t: string) => `<div style="font-size:10px;font-weight:bold;letter-spacing:.08em;text-transform:uppercase;color:${C.soft};margin:0 0 3px">${escapeHtml(t)}</div>`;
const field = (l: string, valueHtml: string, mb = 14) => `<div style="margin:0 0 ${mb}px">${label(l)}<div style="font-size:14px;line-height:1.5;color:${C.ink}">${valueHtml}</div></div>`;
const divider = `<div style="height:1px;background:${C.rule};margin:18px 0"></div>`;
const callout = (inner: string) => `<div style="background:#F7F8F5;border-left:3px solid ${ACCENT};padding:12px 14px;margin:18px 0;font-size:13px;line-height:1.55;color:${C.ink}">${inner}</div>`;
const button = (href: string, text: string) =>
  `<a href="${escapeHtml(href)}" style="display:inline-block;background:${HEADER};color:#FFFFFF;text-decoration:none;font-weight:bold;font-size:14px;padding:12px 20px;border-radius:999px;margin:6px 6px 0 0">${escapeHtml(text)} &rarr;</a>`;
const para = (t: string) => `<p style="margin:0 0 12px;font-size:14px;line-height:1.6;color:${C.ink}">${t}</p>`;

const shell = ({ eyebrow, title, meta, body }: { eyebrow: string; title: string; meta?: string; body: string }) => `<!doctype html>
<html><body style="margin:0;padding:0;background:${C.page};font-family:Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.page};padding:24px 12px"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:${C.card};border-radius:12px;overflow:hidden;border:1px solid ${C.rule}">
<tr><td style="background:${HEADER};padding:22px 26px">
<div style="font-size:11px;font-weight:bold;letter-spacing:.1em;text-transform:uppercase;color:${ACCENT}">${escapeHtml(eyebrow)}</div>
<div style="font-size:22px;font-weight:bold;color:#FFFFFF;margin-top:6px">${escapeHtml(title)}</div>
${meta ? `<div style="font-size:12px;color:#B8BDB9;margin-top:6px">${escapeHtml(meta)}</div>` : ''}
</td></tr>
<tr><td style="height:3px;background:${ACCENT};font-size:0;line-height:0">&nbsp;</td></tr>
<tr><td style="padding:24px 26px">${body}</td></tr>
<tr><td style="padding:14px 26px;border-top:1px solid ${C.rule};font-size:11px;color:${C.faint}">${escapeHtml(SITE_NAME)} &middot; ${escapeHtml(SITE_DOMAIN)} &middot; ${escapeHtml(REPLY.headerTagline)}</td></tr>
</table></td></tr></table></body></html>`;

const itemsHtml = (o: StoredOrder) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:13px;color:${C.ink}">${o.items
    .map((i) => `<tr><td style="padding:6px 0;border-bottom:1px solid ${C.rule}">${escapeHtml(i.name)}<br><span style="color:${C.soft}">${escapeHtml(i.variant)} &times; ${i.quantity}</span></td><td align="right" style="padding:6px 0;border-bottom:1px solid ${C.rule};white-space:nowrap">${money(i.lineTotal)}</td></tr>`)
    .join('')}${o.discount ? `<tr><td style="padding:8px 0;color:${C.soft}">Crypto discount (5%)</td><td align="right" style="padding:8px 0;color:#15803D">&minus;${money(o.discount)}</td></tr>` : ''}<tr><td style="padding:8px 0;color:${C.soft}">Shipping</td><td align="right" style="padding:8px 0">${o.shipping === 0 ? 'Free' : money(o.shipping)}</td></tr><tr><td style="padding:4px 0;font-weight:bold">Total</td><td align="right" style="padding:4px 0;font-weight:bold">${money(o.amountDue)}</td></tr></table>`;
const itemsText = (o: StoredOrder) =>
  [...o.items.map((i) => `- ${i.name} (${i.variant}) x${i.quantity}: ${money(i.lineTotal)}`), ...(o.discount ? [`Crypto discount (5%): -${money(o.discount)}`] : []), `Shipping: ${o.shipping === 0 ? 'Free' : money(o.shipping)}`, `Total: ${money(o.amountDue)}`].join('\n');

// ---------------------------------------------------------------- emails
/** To the shop: a new invoice order, with a link straight into the dashboard. */
export const orderNotificationEmail = (o: StoredOrder) => ({
  subject: `New order ${o.orderNumber}: ${money(o.amountDue)} (${o.paymentMethod})`,
  text: `New order ${o.orderNumber}\n${o.customerName} <${o.customerEmail}> ${o.customerPhone}\n${o.production ? `Production: ${o.production}\n` : ''}Ship to: ${o.address}\n\n${itemsText(o)}\n${o.notes ? `\nNotes: ${o.notes}\n` : ''}\nReply in the dashboard: ${SITE_URL}/admin/orders/${o.orderNumber}`,
  html: shell({
    eyebrow: 'New order',
    title: `${o.orderNumber} · ${money(o.amountDue)}`,
    meta: `${o.paymentMethod} · ${new Date(o.createdAt).toLocaleString(REPLY.currency.locale, { timeZone: 'Australia/Sydney' })}`,
    body:
      field('Customer', `${escapeHtml(o.customerName)}<br>${escapeHtml(o.customerEmail)}<br>${escapeHtml(o.customerPhone)}`) +
      (o.production ? field('Production / organisation', escapeHtml(o.production)) : '') +
      field('Ship to', escapeHtml(o.address)) +
      divider + itemsHtml(o) +
      (o.notes ? divider + field('Notes', escapeHtml(o.notes)) : '') +
      `<div style="margin-top:20px">${button(`${SITE_URL}/admin/orders/${o.orderNumber}`, 'Reply in Dashboard')}</div>`
  })
});

/** To the customer: their order record. No payment details yet; those come from the dashboard. */
export const orderConfirmationEmail = (o: StoredOrder) => ({
  subject: `We've received your order ${o.orderNumber}`,
  text: `Hi ${o.customerName},\n\nThanks for your order ${o.orderNumber}. We'll email you the payment details shortly. Your order is confirmed and dispatched once payment is received.\n\n${itemsText(o)}\n\nShipping to: ${o.address}\n\nQuestions? Reply to this email.\n${SITE_NAME}`,
  html: shell({
    eyebrow: 'Order received',
    title: `Thanks, ${o.customerName.split(' ')[0] || 'there'}`,
    meta: `Order ${o.orderNumber}`,
    body:
      para(`We've received your order <strong>${escapeHtml(o.orderNumber)}</strong>. <strong>Watch for a follow-up email with the payment details</strong>; we'll send it shortly.`) +
      para('Your order is confirmed and dispatched once payment is received.') +
      divider + itemsHtml(o) + divider +
      field('Shipping to', escapeHtml(o.address)) +
      para(`Questions? Just reply to this email.`)
  })
});

/** To the customer: the payment details the admin pasted, as separate lines, plus a link to the copy page. */
export const paymentDetailsEmail = (
  o: StoredOrder,
  parts: { label: string; opening: string; closing: string },
  fields: PaymentField[],
  opts: { withItems?: boolean } = {} // true when sent automatically at order time (crypto)
) => {
  const detailsUrl = `${SITE_URL}/order/payment-details?id=${encodeURIComponent(o.orderNumber)}`;
  const confirmUrl = `${SITE_URL}/order/confirm-payment?id=${encodeURIComponent(o.orderNumber)}`;
  const terms = paymentTermsLines(o.orderNumber);
  return {
    subject: `Payment details for order ${o.orderNumber}: ${money(o.amountDue)} due`,
    text: [`Hi ${o.customerName},`, '', `Order ${o.orderNumber}: ${money(o.amountDue)} due (${parts.label}).`, '', parts.opening, '', ...fields.map((f) => `${f.label}: ${f.value}`), '', parts.closing, '', ...terms.map((t) => `- ${t}`), '', `Copy each detail: ${detailsUrl}`, `Upload your payment confirmation: ${confirmUrl}`, '', SITE_NAME].join('\n'),
    html: shell({
      eyebrow: 'Payment details',
      title: `${money(o.amountDue)} due`,
      meta: `Order ${o.orderNumber} · ${parts.label}`,
      body:
        field('Order', escapeHtml(o.orderNumber)) +
        field('Amount due', `<span style="font-size:20px;font-weight:bold;color:${C.ink}">${money(o.amountDue)}</span>`) +
        divider + para(escapeHtml(parts.opening)) +
        fields.map((f) => field(f.label, `<span style="font-family:Consolas,Menlo,monospace;font-size:15px">${escapeHtml(f.value)}</span>`, 10)).join('') +
        para(escapeHtml(parts.closing)) +
        `<div>${button(detailsUrl, 'View & copy payment details')}</div>` +
        (opts.withItems ? divider + itemsHtml(o) + field('Shipping to', escapeHtml(o.address)) : '') +
        callout(`<ul style="margin:0;padding-left:18px">${terms.map((t) => `<li style="margin:3px 0">${escapeHtml(t)}</li>`).join('')}</ul>`) +
        `<div>${button(confirmUrl, "I've paid: upload confirmation")}${button(`mailto:${REPLY.channels.email}?subject=${encodeURIComponent(`Order ${o.orderNumber}`)}`, 'Reply to us')}</div>`
    })
  };
};

/** To the customer: the admin's typed reply to an enquiry. */
export const enquiryReplyEmail = (name: string, original: string, reply: string) => ({
  subject: `Re: your enquiry to ${SITE_NAME}`,
  text: `Hi ${name},\n\n${reply}\n\n---\nYour message:\n${original}\n\n${SITE_NAME}\n${SITE_URL}`,
  html: shell({
    eyebrow: 'Reply to your enquiry',
    title: `Hi ${name.split(' ')[0] || 'there'}`,
    body:
      reply.split(/\n{2,}/).map((p) => para(escapeHtml(p).replace(/\n/g, '<br>'))).join('') +
      divider + field('Your message', `<span style="color:${C.soft}">${escapeHtml(original).replace(/\n/g, '<br>')}</span>`) +
      `<div>${button(`${SITE_URL}/shop`, 'Shop prop money')}</div>`
  })
});

/** To the shop: a contact form or quote request, with a link into the dashboard. */
export const enquiryNotificationEmail = (e: { id: string; type: string; name: string; email: string; phone?: string; message: string; meta?: Record<string, string> }) => ({
  subject: `New ${e.type === 'quote' ? 'quote request' : 'enquiry'} from ${e.name}`,
  text: `${e.type === 'quote' ? 'Quote request' : 'Enquiry'} ${e.id}\n${e.name} <${e.email}> ${e.phone || ''}\n${Object.entries(e.meta || {}).map(([k, v]) => `${k}: ${v}`).join('\n')}\n\n${e.message}\n\nReply in the dashboard: ${SITE_URL}/admin/enquiries/${e.id}`,
  html: shell({
    eyebrow: e.type === 'quote' ? 'New quote request' : 'New enquiry',
    title: e.name,
    meta: e.id,
    body:
      field('From', `${escapeHtml(e.name)}<br>${escapeHtml(e.email)}${e.phone ? `<br>${escapeHtml(e.phone)}` : ''}`) +
      Object.entries(e.meta || {}).map(([k, v]) => field(k, escapeHtml(v))).join('') +
      divider + field('Message', escapeHtml(e.message).replace(/\n/g, '<br>')) +
      `<div style="margin-top:8px">${button(`${SITE_URL}/admin/enquiries/${e.id}`, 'Reply in Dashboard')}</div>`
  })
});

/** To the shop: the customer says they've paid, with their screenshot attached. */
export const paymentConfirmationEmail = (o: StoredOrder, note: string) => ({
  subject: `Payment confirmation uploaded for ${o.orderNumber}`,
  text: `${o.customerName} uploaded a payment confirmation for ${o.orderNumber} (${money(o.amountDue)}).\n${note ? `Note: ${note}\n` : ''}\nCheck your bank, then dispatch: ${SITE_URL}/admin/orders/${o.orderNumber}`,
  html: shell({
    eyebrow: 'Payment confirmation',
    title: `${o.orderNumber} · ${money(o.amountDue)}`,
    meta: o.customerName,
    body:
      para('The customer has uploaded a payment confirmation (attached). Check it has cleared in your account before dispatching.') +
      (note ? field('Customer note', escapeHtml(note)) : '') +
      `<div>${button(`${SITE_URL}/admin/orders/${o.orderNumber}`, 'Open order')}</div>`
  })
});
