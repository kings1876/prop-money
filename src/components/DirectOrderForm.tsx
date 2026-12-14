import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, CreditCard, Lock, Send, Upload, Wallet, Landmark, Mail } from 'lucide-react';
import { CartItem } from '../types';
import { ProductImage } from './ProductImage';
import { CopyField } from './CopyField';
import { itemPrice, cartSubtotal, shippingFor, formatAud, MIN_ORDER_AUD, meetsMinimum, cryptoDiscount } from '../lib/pricing';
import { placeInvoiceOrder, ORDERS_EMAIL } from '../lib/leads';
import { makeOrderNumber, findMethod, money } from '../lib/order';
import { CRYPTO_METHOD_IDS, BANK_METHOD_IDS } from '../config/reply';

// Direct order form (as on barfridgesforsale.com.au): delivery details, payment tiles, order summary.
// Crypto orders show the wallet, network, exact coin amount and a QR code on screen straight away
// (and by email); bank / PayID / Osko details are emailed after the order is reviewed.

type MethodId = 'card' | string;

interface Instructions {
  method: string;
  opening: string;
  closing: string;
  fields: { label: string; value: string }[];
  address?: string;
  network?: string;
  coin?: { amount: string; symbol: string; rateAud: number } | null;
}

interface DirectOrderFormProps {
  items: CartItem[];
  allowCard?: boolean; // card (Stripe) is offered at the cart checkout only
  onPlaced?: () => void; // e.g. clear the cart
  heading?: string;
}

const TILE_SUB: Record<string, string> = {
  'usdt-trc20': '(TRC20)',
  btc: '(BTC)',
  eth: '(ETH)',
  'bank-transfer': 'EFT',
  payid: 'Instant',
  osko: 'Instant'
};
const TILE_NAME: Record<string, string> = {
  'usdt-trc20': 'USDT',
  btc: 'Bitcoin',
  eth: 'Ethereum',
  'bank-transfer': 'Bank Transfer',
  payid: 'PayID',
  osko: 'Osko'
};
const METHOD_ORDER = ['usdt-trc20', 'btc', 'eth', ...BANK_METHOD_IDS];

const input = 'w-full bg-[#121B38] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400';

/** QR code for a wallet address, generated in the browser (library loaded on demand). */
const WalletQr: React.FC<{ value: string }> = ({ value }) => {
  const [src, setSrc] = useState('');
  useEffect(() => {
    let live = true;
    import('qrcode')
      .then((QR) => QR.toDataURL(value, { margin: 1, width: 360, errorCorrectionLevel: 'M' }))
      .then((url) => live && setSrc(url))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [value]);
  return src ? (
    <img src={src} alt={`QR code for wallet ${value}`} width={180} height={180} className="rounded-xl bg-white p-2" />
  ) : (
    <div className="w-[180px] h-[180px] rounded-xl bg-slate-800" aria-hidden="true" />
  );
};

export const DirectOrderForm: React.FC<DirectOrderFormProps> = ({ items, allowCard = false, onPlaced, heading = 'Direct Order Form' }) => {
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', address: '', suburb: '', state: 'NSW', postcode: '', production: '', notes: '' });
  const [methodId, setMethodId] = useState<MethodId>('usdt-trc20');
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [placed, setPlaced] = useState<{ orderNumber: string; amountDue: number; method: string; instructions?: Instructions } | null>(null);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value });

  const isCrypto = CRYPTO_METHOD_IDS.includes(methodId);
  const subtotal = cartSubtotal(items);
  const shipping = shippingFor(subtotal);
  const discount = isCrypto ? cryptoDiscount(subtotal) : 0;
  const total = subtotal - discount + shipping;
  const methods = [...(allowCard ? ['card'] : []), ...METHOD_ORDER];

  const startCardCheckout = async () => {
    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: items.map((i) => ({ productId: i.product.id, variantId: i.selectedVariant?.id, quantity: i.quantity })),
        customer: form
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.url) throw new Error(data.error || 'We could not start the card payment. Please try another payment method.');
    window.location.assign(data.url);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!meetsMinimum(subtotal)) return setError(`The minimum order is ${formatAud(MIN_ORDER_AUD)} before shipping. Add ${formatAud(MIN_ORDER_AUD - subtotal)} more.`);
    if (!agree) return setError('Please confirm the prop notes are for film, TV, theatre, photography or training use.');
    setBusy(true);
    try {
      if (methodId === 'card') return await startCardCheckout();
      const orderNumber = makeOrderNumber();
      const { sent, data } = await placeInvoiceOrder(orderNumber, items, { ...form }, methodId);
      if (!sent) {
        throw new Error(typeof data.error === 'string' ? data.error : `We could not place your order. Please email it to ${ORDERS_EMAIL}.`);
      }
      setPlaced({ orderNumber, amountDue: Number(data.amountDue) || total, method: findMethod(methodId).label, instructions: data.instructions as Instructions | undefined });
      onPlaced?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  // ---------------------------------------------------------------- after the order is placed
  if (placed) {
    const ins = placed.instructions;
    return (
      <div className="rounded-2xl border border-slate-800 bg-[#0E162F] p-6 sm:p-8 space-y-6">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-8 h-8 text-emerald-400 shrink-0" />
          <div>
            <p className="text-xs uppercase tracking-widest font-bold text-amber-400">Order {placed.orderNumber} placed</p>
            <h2 className="font-display text-2xl font-extrabold text-white">
              {ins ? `Send ${ins.coin ? `${ins.coin.amount} ${ins.coin.symbol}` : money(placed.amountDue)} to complete your order` : 'Thank you, your order is in'}
            </h2>
            <p className="text-sm text-slate-300 mt-1">
              {ins
                ? `We've also emailed these details to ${form.email}.`
                : `We've emailed a copy to ${form.email}. We'll review your order and email the ${placed.method} details shortly, so please wait for them before you pay.`}
            </p>
          </div>
        </div>

        {ins && (
          <div className="grid gap-6 md:grid-cols-[auto,1fr] items-start">
            {ins.address && (
              <div className="flex flex-col items-center gap-2">
                <WalletQr value={ins.address} />
                <span className="text-[11px] text-slate-400">Scan with your wallet app</span>
              </div>
            )}
            <div className="space-y-3 min-w-0">
              <p className="text-sm text-slate-200">{ins.opening}</p>
              {ins.fields.map((f) => <CopyField key={f.label} label={f.label} value={f.value} />)}
              <p className="rounded-lg border border-amber-500/30 bg-amber-950/40 p-3 text-xs text-amber-100">{ins.closing}</p>
              {ins.coin && (
                <p className="text-[11px] text-slate-400">
                  Amount for {money(placed.amountDue)} at 1 {ins.coin.symbol} = {money(ins.coin.rateAud)} when you ordered. Your order ships once the payment confirms on the network.
                </p>
              )}
              <Link
                to={`/order/confirm-payment?id=${encodeURIComponent(placed.orderNumber)}`}
                className="inline-flex items-center gap-2 rounded-lg bg-amber-400 hover:bg-amber-300 px-5 py-3 text-sm font-bold text-slate-950"
              >
                <Upload className="w-4 h-4" /> I've paid: upload confirmation
              </Link>
            </div>
          </div>
        )}

        {!ins && (
          <p className="flex items-center gap-2 text-sm text-slate-300">
            <Mail className="w-4 h-4 text-amber-400" /> Total payable: <span className="font-bold text-white">{money(placed.amountDue)}</span>
          </p>
        )}
      </div>
    );
  }

  // ---------------------------------------------------------------- the form
  return (
    <form onSubmit={submit} className="grid gap-6 lg:grid-cols-12 items-start">
      <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-[#0E162F] p-6 sm:p-8 space-y-6">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white">{heading}</h2>
          <p className="text-sm text-emerald-400 font-semibold mt-1">Automatic 5% Discount for Crypto Payments</p>
        </div>

        <fieldset className="space-y-4">
          <legend className="text-sm font-bold text-white mb-3">Australian Delivery Address & Contact</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block"><span className="block text-xs text-slate-300 mb-1">Full Name *</span><input id="dof-name" required autoComplete="name" value={form.fullName} onChange={set('fullName')} className={input} /></label>
            <label className="block"><span className="block text-xs text-slate-300 mb-1">Contact Email *</span><input id="dof-email" type="email" required autoComplete="email" value={form.email} onChange={set('email')} className={input} /></label>
            <label className="block"><span className="block text-xs text-slate-300 mb-1">Mobile Phone (for courier SMS) *</span><input id="dof-phone" type="tel" required autoComplete="tel" value={form.phone} onChange={set('phone')} className={input} /></label>
            <label className="block"><span className="block text-xs text-slate-300 mb-1">Street Address *</span><input id="dof-address" required autoComplete="street-address" value={form.address} onChange={set('address')} className={input} /></label>
            <div className="grid grid-cols-3 gap-2 sm:col-span-2">
              <label className="block"><span className="block text-xs text-slate-300 mb-1">Suburb / City *</span><input id="dof-suburb" required autoComplete="address-level2" value={form.suburb} onChange={set('suburb')} className={input} /></label>
              <label className="block"><span className="block text-xs text-slate-300 mb-1">State *</span>
                <select id="dof-state" value={form.state} onChange={set('state')} className={input}>
                  {['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'ACT', 'NT'].map((s) => <option key={s}>{s}</option>)}
                </select>
              </label>
              <label className="block"><span className="block text-xs text-slate-300 mb-1">Postcode *</span><input id="dof-postcode" required inputMode="numeric" autoComplete="postal-code" value={form.postcode} onChange={set('postcode')} className={input} /></label>
            </div>
            <label className="block sm:col-span-2"><span className="block text-xs text-slate-300 mb-1">Production / company (optional)</span><input id="dof-production" autoComplete="organization" value={form.production} onChange={set('production')} className={input} /></label>
          </div>
        </fieldset>

        <fieldset className="space-y-3">
          <legend className="flex items-center gap-2 text-sm font-bold text-white mb-3">
            Select Payment Method <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">5% off crypto</span>
          </legend>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2" role="radiogroup" aria-label="Payment method">
            {methods.map((id) => {
              const crypto = CRYPTO_METHOD_IDS.includes(id);
              const selected = methodId === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setMethodId(id)}
                  className={`relative rounded-xl border p-3 text-left transition-all cursor-pointer ${selected ? 'border-amber-400 bg-amber-500/10' : 'border-slate-700 bg-[#121B38] hover:border-slate-500'}`}
                >
                  <span className="flex items-center gap-1.5 text-sm font-bold text-white">
                    {id === 'card' ? <CreditCard className="w-4 h-4 text-amber-400" /> : crypto ? <Wallet className="w-4 h-4 text-amber-400" /> : <Landmark className="w-4 h-4 text-slate-400" />}
                    {id === 'card' ? 'Card' : TILE_NAME[id]}
                  </span>
                  <span className="block text-[11px] text-slate-400">{id === 'card' ? 'Visa · Mastercard · Amex' : TILE_SUB[id]}</span>
                  {crypto && <span className="absolute top-2 right-2 rounded bg-emerald-500 px-1.5 py-0.5 text-[10px] font-bold text-white">-5%</span>}
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            <strong className="text-slate-300">How payment works:</strong> for cryptocurrency, the wallet address, network, exact amount and a QR code appear on screen as soon as you place your order, and we email them to you too. For bank transfer, PayID and Osko we email you the payment details after we review your order, so please wait for them before you pay.
          </p>
        </fieldset>

        <label className="flex items-start gap-2.5 text-xs text-slate-300 cursor-pointer p-3 bg-slate-900/60 border border-slate-800 rounded-lg">
          <input id="dof-agree" type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 accent-amber-400" />
          <span>
            <strong>Legal compliance:</strong> these prop notes are for film, television, theatre, photography or training only. Passing or attempting to spend prop money as genuine currency is an offence under the <em>Crimes (Currency) Act 1981</em>.
          </span>
        </label>
      </div>

      {/* Order summary */}
      <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-[#0E162F] p-6 sm:p-8 space-y-5 lg:sticky lg:top-24">
        <h3 className="font-display text-lg font-bold text-white">Order Summary <span className="text-sm font-normal text-slate-400">· {items.reduce((a, b) => a + b.quantity, 0)} item(s)</span></h3>
        <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
          {items.map((item) => (
            <div key={`${item.product.id}-${item.selectedVariant?.id}`} className="flex gap-3 items-center">
              <div className="w-16 h-12 rounded bg-[#0A0F22] overflow-hidden shrink-0"><ProductImage product={item.product} sizes="64px" /></div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-white truncate">{item.product.name}</p>
                <p className="text-[11px] text-slate-400">{item.selectedVariant?.name} · Qty {item.quantity} × {formatAud(itemPrice(item))}</p>
              </div>
              <span className="text-xs font-bold text-white tabular-nums">{formatAud(itemPrice(item) * item.quantity)}</span>
            </div>
          ))}
        </div>
        <dl className="space-y-2 border-t border-slate-800 pt-4 text-sm">
          <div className="flex justify-between text-slate-300"><dt>Products Subtotal:</dt><dd className="tabular-nums text-white">{formatAud(subtotal)}</dd></div>
          <div className="flex justify-between text-slate-300"><dt>Nationwide Shipping:</dt><dd className="text-emerald-400 font-semibold">{shipping === 0 ? 'FREE' : formatAud(shipping)}</dd></div>
          {isCrypto && <div className="flex justify-between text-emerald-400"><dt>Crypto Payment Discount (-5%):</dt><dd className="tabular-nums font-semibold">−{formatAud(discount)}</dd></div>}
          <div className="flex justify-between items-baseline border-t border-slate-800 pt-3"><dt className="font-bold text-white">Total AUD Payable:</dt><dd className="font-display text-2xl font-extrabold text-amber-300 tabular-nums">{formatAud(total)}</dd></div>
        </dl>
        {!isCrypto && meetsMinimum(subtotal) && <p className="text-xs text-emerald-400">Pay with USDT, BTC or ETH instead and save {formatAud(cryptoDiscount(subtotal))}.</p>}
        {!meetsMinimum(subtotal) && (
          <p className="rounded-lg border border-amber-500/30 bg-amber-950/40 px-3 py-2.5 text-xs text-amber-200">
            The minimum order is {formatAud(MIN_ORDER_AUD)} before shipping. Add {formatAud(MIN_ORDER_AUD - subtotal)} more. <Link to="/shop" className="font-semibold underline">Continue shopping</Link>
          </p>
        )}
        {error && <p role="alert" className="flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-500/15 p-3 text-xs text-rose-200"><AlertCircle className="w-4 h-4 shrink-0" />{error}</p>}
        <button
          type="submit"
          disabled={busy || !meetsMinimum(subtotal)}
          className="w-full py-4 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors"
        >
          <Send className="w-4 h-4" />
          {busy ? 'Placing order…' : methodId === 'card' ? `Continue to Secure Payment (${formatAud(total)})` : isCrypto ? `Place Order & Lock 5% Discount (${formatAud(total)})` : `Place Order (${formatAud(total)})`}
        </button>
        <p className="flex items-center gap-2 text-[11px] text-slate-400"><Lock className="w-3.5 h-3.5 text-emerald-400" /> GST included · Free nationwide tracked shipping</p>
      </div>
    </form>
  );
};
