// Sends forms to POST /api/contact (api/contact.ts), which saves them to the Reply Portal dashboard
// and emails the shop over SMTP. Until either is configured nothing is sent and the caller shows the
// email address instead, so a lead is never silently dropped.
import type { CartItem } from '../types';

export const ORDERS_EMAIL = 'orders@australianprops.com';

export type FormName = 'quote' | 'contact';

const post = async (body: object): Promise<{ sent: boolean; data: Record<string, unknown> }> => {
  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await res.json().catch(() => ({}));
    return { sent: res.ok && data.ok === true, data };
  } catch {
    return { sent: false, data: {} };
  }
};

export const sendLead = async (formName: FormName, subject: string, fields: Record<string, string>) =>
  post({ formName, subject, fields });

/** Invoice (EFT) or crypto order from checkout. Prices are recalculated on the server from the catalogue. */
export const placeInvoiceOrder = async (
  orderNumber: string,
  items: CartItem[],
  customer: Record<string, string>,
  paymentMethodId = 'bank-transfer',
  channel: 'email' | 'whatsapp' = 'email'
) =>
  post({
    formName: 'order',
    orderNumber,
    channel,
    paymentMethodId,
    customer,
    items: items.map((i) => ({ productId: i.product.id, variantId: i.selectedVariant?.id, quantity: i.quantity }))
  });
