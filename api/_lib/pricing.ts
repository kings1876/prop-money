import { PRODUCTS } from '../../src/data/products.js';
import { shippingFor, meetsMinimum, cryptoDiscount, MIN_ORDER_AUD } from '../../src/lib/pricing.js';
import type { OrderLine } from '../../src/lib/order.js';

const MAX_QTY_PER_LINE = 50;

export interface CartLine { productId: string; variantId?: string; quantity: number }

/** Prices a cart from the catalogue (never from client-sent prices) and applies the minimum order. */
export const priceCart = (
  items: CartLine[],
  opts: { crypto?: boolean } = {}
): { ok: true; lines: OrderLine[]; subtotal: number; discount: number; shipping: number; total: number } | { ok: false; error: string } => {
  if (!Array.isArray(items) || items.length === 0 || items.length > 40) return { ok: false, error: 'Your order bag is empty.' };
  const lines: OrderLine[] = [];
  let subtotal = 0;
  for (const item of items) {
    const product = PRODUCTS.find((p) => p.id === item.productId);
    const variant = product?.variants.find((v) => v.id === item.variantId) ?? product?.variants.find((v) => v.isDefault);
    const quantity = Math.floor(Number(item.quantity));
    if (!product || !variant || !(quantity >= 1 && quantity <= MAX_QTY_PER_LINE)) {
      return { ok: false, error: 'One of the items in your bag is no longer available. Please refresh and try again.' };
    }
    subtotal += variant.price * quantity;
    lines.push({ name: product.name, variant: variant.name, quantity, lineTotal: variant.price * quantity });
  }
  if (!meetsMinimum(subtotal)) return { ok: false, error: `The minimum order is $${MIN_ORDER_AUD} AUD before shipping.` };
  const shipping = shippingFor(subtotal);
  const discount = opts.crypto ? cryptoDiscount(subtotal) : 0;
  return { ok: true, lines, subtotal, discount, shipping, total: Math.round((subtotal - discount + shipping) * 100) / 100 };
};
