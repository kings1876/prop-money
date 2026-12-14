// Order helpers shared by the browser, the admin dashboard and the api/ functions (no browser- or
// Node-only imports): order numbers, money formatting, payment-detail parsing and payment terms.
import { ORDER_PREFIX, REPLY, DEFAULT_METHOD_ID } from '../config/reply.js';

export interface OrderLine {
  name: string;
  variant: string;
  quantity: number;
  lineTotal: number;
}

export type OrderStatus = 'pending' | 'payment-sent' | 'payment-confirmed';
export type OrderChannel = 'email' | 'whatsapp';

export interface PaymentField {
  label: string;
  value: string;
}

export interface StoredOrder {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  production?: string;
  address: string;
  items: OrderLine[];
  subtotal: number;
  discount?: number; // crypto discount (5%), already taken off amountDue
  shipping: number;
  amountDue: number;
  paymentMethod: string;
  paymentMethodId?: string; // REPLY.paymentMethods id chosen at checkout (bank transfer or a crypto wallet)
  notes?: string;
  status: OrderStatus;
  channel: OrderChannel;
  createdAt: string;
  paymentDetails?: { methodId: string; fields: PaymentField[]; sentAt: string };
  paymentConfirmedAt?: string;
}

export type EnquiryType = 'contact' | 'quote';

export interface StoredEnquiry {
  id: string;
  type: EnquiryType;
  name: string;
  email: string;
  phone?: string;
  message: string;
  meta?: Record<string, string>;
  status: 'new' | 'replied';
  createdAt: string;
  repliedAt?: string;
}

// No 0/O/1/I/L, so a reference read off a screenshot or over the phone can't be misread.
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** Called client-side at checkout, so the same reference appears in the dashboard and both emails. */
export const makeOrderNumber = (prefix = ORDER_PREFIX) => {
  const t = Date.now().toString(36).toUpperCase().slice(-4);
  const bytes = typeof crypto !== 'undefined' && crypto.getRandomValues
    ? Array.from(crypto.getRandomValues(new Uint8Array(2)))
    : [Math.floor(Math.random() * 256), Math.floor(Math.random() * 256)];
  return `${prefix}-${t}${bytes.map((b) => ALPHABET[b % ALPHABET.length]).join('')}`;
};

export const ORDER_NUMBER_PATTERN = new RegExp(`^${ORDER_PREFIX}-[A-Z0-9]{4,8}$`);

export const makeEnquiryId = () =>
  `ENQ-${(Date.now().toString(36) + Math.random().toString(36).slice(2, 6)).toUpperCase().slice(-8)}`;

export const money = (amount: number) =>
  new Intl.NumberFormat(REPLY.currency.locale, { style: 'currency', currency: REPLY.currency.code }).format(amount);

export const findMethod = (methodId?: string) =>
  REPLY.paymentMethods.find((m) => m.id === methodId) ?? REPLY.paymentMethods.find((m) => m.id === DEFAULT_METHOD_ID)!;

/** Opening/closing sentences for a payment method, with {amount} and {ref} filled in. */
export const paymentMethodParts = (methodId: string, amount: number, ref: string) => {
  const m = findMethod(methodId);
  const fill = (s: string) => s.replace(/\{amount\}/g, money(amount)).replace(/\{ref\}/g, ref);
  return { label: m.label, opening: fill(m.opening), closing: fill(m.closing) };
};

/** Standing terms shown with every set of payment details (email, page and preview). */
export const paymentTermsLines = (ref: string) => [
  'Your order is confirmed once payment is received. It is not final until then.',
  `Use your order number, ${ref}, as the payment reference.`,
  REPLY.dispatchLine,
  REPLY.complianceLine
];

const KNOWN_LABELS = [
  'account name', 'account number', 'account no', 'bsb', 'bank name', 'branch code', 'routing number',
  'beneficiary name', 'beneficiary', 'swift code', 'swift', 'bic', 'iban', 'payid', 'pay id',
  'paypal email', 'paypal.me', 'paypal', 'payment link', 'reference'
].sort((a, b) => b.length - a.length);

const LABEL_PATTERN = new RegExp(
  `^(${KNOWN_LABELS.map((l) => l.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\s*[:\\-]?\\s+(.+)$`,
  'i'
);

const SPECIAL_LABELS: Record<string, string> = { payid: 'PayID', 'pay id': 'PayID', iban: 'IBAN', swift: 'SWIFT', 'swift code': 'SWIFT code', 'paypal.me': 'PayPal.me', paypal: 'PayPal', 'paypal email': 'PayPal email' };
const titleCase = (s: string) =>
  SPECIAL_LABELS[s.toLowerCase()] ?? s.replace(/\S+/g, (w) => (w.length <= 3 ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1).toLowerCase()));

/**
 * Splits one pasted block of payment details into copyable fields:
 * 1. "Label: value" lines (any label);
 * 2. lines starting with a known label word ("BSB 062-000");
 * 3. anything else becomes "Detail" / "Detail 2" ...
 */
export const parsePaymentDetail = (text: string): PaymentField[] => {
  const lines = String(text || '').split('\n').map((l) => l.trim()).filter(Boolean);
  let unlabeled = 0;
  return lines.map((line) => {
    const colon = line.indexOf(':');
    if (colon > 0 && colon < line.length - 1 && !/^https?$/i.test(line.slice(0, colon))) {
      return { label: line.slice(0, colon).trim(), value: line.slice(colon + 1).trim() };
    }
    const match = line.match(LABEL_PATTERN);
    if (match) return { label: titleCase(match[1]), value: match[2].trim() };
    unlabeled += 1;
    return { label: unlabeled > 1 ? `Detail ${unlabeled}` : 'Detail', value: line };
  });
};
