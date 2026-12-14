import { CartItem } from '../types';

// Store-wide shipping rule (AUD). Shared by the cart, the order form and api/_lib/pricing.ts.
export const SHIPPING_FLAT_AUD = 12.95;
export const FREE_SHIPPING_THRESHOLD_AUD = 150;
// Minimum order, on the subtotal before shipping. Enforced in the cart, the order form and api/contact.ts.
// It is above the free-shipping threshold, so every order that meets it ships free.
export const MIN_ORDER_AUD = 250;
export const meetsMinimum = (subtotal: number) => subtotal >= MIN_ORDER_AUD;

// Paying in crypto (BTC, USDT, ETH) takes 5% off the products subtotal. The minimum order is checked
// on the subtotal before the discount.
export const CRYPTO_DISCOUNT_RATE = 0.05;
export const cryptoDiscount = (subtotal: number) => Math.round(subtotal * CRYPTO_DISCOUNT_RATE * 100) / 100;

export const itemPrice = (item: CartItem) => item.selectedVariant?.price ?? item.product.price;

export const cartSubtotal = (items: CartItem[]) =>
  items.reduce((sum, item) => sum + itemPrice(item) * item.quantity, 0);

export const shippingFor = (subtotal: number) =>
  subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD_AUD ? 0 : SHIPPING_FLAT_AUD;

export const formatAud = (amount: number) =>
  `$${amount.toFixed(Number.isInteger(amount) ? 0 : 2)} AUD`;

// Flat tiered price for a quantity of prop notes — same rate for every denomination.
// Mirrors the variant prices in src/data/products.ts.
export const priceForNotes = (notes: number) => {
  const perNote = notes <= 100 ? 0.4 : notes <= 200 ? 0.35 : notes <= 500 ? 0.3 : notes <= 1000 ? 0.25 : notes <= 2500 ? 0.2 : 0.15;
  return Math.round(notes * perNote) - 1;
};
