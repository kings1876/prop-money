import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Routes, Route, Link, NavLink, useNavigate, useParams } from 'react-router-dom';
import { Lock, LogOut, Package, Mail, Trash2, ArrowLeft, Send, AlertTriangle, CheckCircle2, MessageCircle } from 'lucide-react';
import { REPLY, SITE_NAME, CRYPTO_METHOD_IDS, DEFAULT_METHOD_ID } from '../config/reply';
import { money, parsePaymentDetail, paymentMethodParts, paymentTermsLines, findMethod, type StoredOrder, type StoredEnquiry } from '../lib/order';
import { adminFetch, loadPasscode, savePasscode } from './adminApi';

// Reply Portal (WebForge Section P): passcode-gated dashboard at /admin. Private operator tool:
// dark shell, accent from REPLY.brand.primary, never indexed (robots.txt + noindex meta).

const ACCENT = REPLY.brand.primary;
const Ctx = createContext<{ passcode: string; signOut: () => void }>({ passcode: '', signOut: () => {} });
const useAdmin = () => useContext(Ctx);

const fmtDate = (iso?: string) =>
  iso ? new Date(iso).toLocaleString(REPLY.currency.locale, { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Australia/Sydney' }) : '';

const card = 'rounded-xl border border-white/10 bg-[#17191C] p-5';
const btn = 'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold transition-colors cursor-pointer disabled:opacity-50';
const primaryBtn = `${btn} text-white`;
const ghostBtn = `${btn} border border-white/15 text-stone-200 hover:bg-white/5`;

const ORDER_STATUS: Record<StoredOrder['status'], { label: string; cls: string }> = {
  pending: { label: 'Pending', cls: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
  'payment-sent': { label: 'Payment details sent', cls: 'bg-sky-500/15 text-sky-300 border-sky-500/30' },
  'payment-confirmed': { label: 'Payment confirmed', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' }
};
const Badge: React.FC<{ label: string; cls: string }> = ({ label, cls }) => (
  <span className={`inline-block whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${cls}`}>{label}</span>
);
const OrderBadge = ({ s }: { s: StoredOrder['status'] }) => <Badge {...ORDER_STATUS[s]} />;
const EnquiryBadge = ({ s }: { s: StoredEnquiry['status'] }) =>
  s === 'new' ? <Badge label="New" cls="bg-amber-500/15 text-amber-300 border-amber-500/30" /> : <Badge label="Replied" cls="bg-emerald-500/15 text-emerald-300 border-emerald-500/30" />;

const ErrorNote: React.FC<{ msg: string }> = ({ msg }) => (
  <p role="alert" className="flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-200">
    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" /> {msg}
  </p>
);

/** Loads a GET endpoint with the passcode; signs out on 401. */
function useAdminGet<T>(path: string) {
  const { passcode, signOut } = useAdmin();
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState('');
  const reload = useCallback(() => {
    setError('');
    adminFetch<T>(passcode, path)
      .then(setData)
      .catch((e) => (e.status === 401 ? signOut() : setError(e.message)));
  }, [passcode, path, signOut]);
  useEffect(reload, [reload]);
  return { data, error, reload };
}

// ---------------------------------------------------------------- gate
const LockScreen: React.FC<{ onUnlock: (p: string) => void; initialError?: string }> = ({ onUnlock, initialError = '' }) => {
  const [value, setValue] = useState('');
  const [error, setError] = useState(initialError);
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await adminFetch(value, '/api/admin/orders');
      onUnlock(value);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="min-h-screen bg-[#0f1012] flex items-center justify-center px-4">
      <form onSubmit={submit} className={`${card} w-full max-w-sm space-y-4`}>
        <div className="flex items-center gap-2 text-white font-bold">
          <Lock className="w-5 h-5" style={{ color: ACCENT }} /> {SITE_NAME} dashboard
        </div>
        <label className="block">
          <span className="block text-xs text-stone-400 mb-1">Passcode</span>
          <input
            id="admin-passcode"
            type="password"
            autoComplete="current-password"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="w-full rounded-lg border border-white/15 bg-[#0f1012] px-3 py-2.5 text-white focus:outline-none focus:border-white/40"
            autoFocus
          />
        </label>
        {error && <ErrorNote msg={error} />}
        <button type="submit" disabled={busy || !value} className={`${primaryBtn} w-full`} style={{ background: ACCENT }}>
          {busy ? 'Checking…' : 'Unlock'}
        </button>
      </form>
    </div>
  );
};

export default function AdminApp() {
  const [passcode, setPasscode] = useState(loadPasscode);
  const signOut = useCallback(() => {
    savePasscode('');
    setPasscode('');
  }, []);
  const value = useMemo(() => ({ passcode, signOut }), [passcode, signOut]);

  useEffect(() => {
    document.title = `Dashboard | ${SITE_NAME}`;
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  if (!passcode) return <LockScreen onUnlock={(p) => (savePasscode(p), setPasscode(p))} />;
  return (
    <Ctx.Provider value={value}>
      <div className="min-h-screen bg-[#0f1012] text-stone-200">
        <AdminNav />
        <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
          <Routes>
            <Route index element={<Hub />} />
            <Route path="orders" element={<OrdersList />} />
            <Route path="orders/:id" element={<OrderDetail />} />
            <Route path="orders/:id/send-payment" element={<SendPayment />} />
            <Route path="enquiries" element={<EnquiriesList />} />
            <Route path="enquiries/:id" element={<EnquiryDetail />} />
            <Route path="*" element={<p>Not found. <Link to="/admin" className="underline">Back to dashboard</Link></p>} />
          </Routes>
        </main>
      </div>
    </Ctx.Provider>
  );
}

const AdminNav = () => {
  const { signOut } = useAdmin();
  const link = ({ isActive }: { isActive: boolean }) => `px-3 py-2 rounded-lg text-sm font-semibold ${isActive ? 'bg-white/10 text-white' : 'text-stone-400 hover:text-white'}`;
  return (
    <header className="border-b border-white/10 bg-[#17191C]">
      <div className="mx-auto max-w-6xl px-4 py-3 flex flex-wrap items-center gap-2">
        <Link to="/admin" className="font-bold text-white mr-3">
          <span style={{ color: ACCENT }}>APM</span> Dashboard
        </Link>
        <nav className="flex gap-1">
          <NavLink to="/admin" end className={link}>Dashboard</NavLink>
          <NavLink to="/admin/orders" className={link}>Orders</NavLink>
          <NavLink to="/admin/enquiries" className={link}>Enquiries</NavLink>
        </nav>
        <button type="button" onClick={signOut} className="ml-auto inline-flex items-center gap-1.5 text-sm text-stone-400 hover:text-white cursor-pointer">
          <LogOut className="w-4 h-4" /> Sign out
        </button>
      </div>
    </header>
  );
};

// ---------------------------------------------------------------- hub
const SetupNotice: React.FC<{ store?: boolean; mail?: boolean }> = ({ store, mail }) =>
  store === false || mail === false ? (
    <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-100 space-y-1">
      <p className="font-bold flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> Setup needed</p>
      {store === false && <p>No database is connected, so new orders and enquiries are emailed but not saved here. In Vercel → Storage, create an Upstash Redis database and connect it to this project.</p>}
      {mail === false && <p>Email (SMTP) is not configured, so payment details and replies can't be sent. Add SMTP_HOST, SMTP_PORT, SMTP_USER and SMTP_PASS in Vercel.</p>}
    </div>
  ) : null;

const Hub = () => {
  const o = useAdminGet<{ orders: StoredOrder[]; storeConfigured: boolean; mailConfigured: boolean }>('/api/admin/orders');
  const e = useAdminGet<{ enquiries: StoredEnquiry[] }>('/api/admin/enquiries');
  const orders = o.data?.orders ?? [];
  const enquiries = e.data?.enquiries ?? [];
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Dashboard</h1>
      <SetupNotice store={o.data?.storeConfigured} mail={o.data?.mailConfigured} />
      {(o.error || e.error) && <ErrorNote msg={o.error || e.error} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <Link to="/admin/orders" className={`${card} hover:border-white/25`}>
          <div className="flex items-center gap-2 text-stone-400 text-sm"><Package className="w-4 h-4" style={{ color: ACCENT }} /> Orders</div>
          <div className="mt-2 text-3xl font-bold text-white tabular-nums">{o.data ? orders.length : '—'}</div>
          <div className="text-sm text-stone-400">{orders.filter((x) => x.status === 'pending').length} waiting for payment details</div>
        </Link>
        <Link to="/admin/enquiries" className={`${card} hover:border-white/25`}>
          <div className="flex items-center gap-2 text-stone-400 text-sm"><Mail className="w-4 h-4" style={{ color: ACCENT }} /> Enquiries</div>
          <div className="mt-2 text-3xl font-bold text-white tabular-nums">{e.data ? enquiries.length : '—'}</div>
          <div className="text-sm text-stone-400">{enquiries.filter((x) => x.status === 'new').length} new</div>
        </Link>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <section className={card}>
          <div className="flex justify-between mb-3"><h2 className="font-bold text-white">Recent orders</h2><Link to="/admin/orders" className="text-sm" style={{ color: ACCENT }}>View all</Link></div>
          {orders.slice(0, 5).map((x) => (
            <Link key={x.orderNumber} to={`/admin/orders/${x.orderNumber}`} className="flex items-center justify-between gap-3 border-t border-white/5 py-2.5 hover:bg-white/5">
              <span className="min-w-0"><span className="font-mono text-white">{x.orderNumber}</span> <span className="text-stone-400 text-sm truncate">{x.customerName}</span></span>
              <OrderBadge s={x.status} />
            </Link>
          ))}
          {o.data && !orders.length && <p className="text-sm text-stone-500">No orders yet.</p>}
        </section>
        <section className={card}>
          <div className="flex justify-between mb-3"><h2 className="font-bold text-white">Recent enquiries</h2><Link to="/admin/enquiries" className="text-sm" style={{ color: ACCENT }}>View all</Link></div>
          {enquiries.slice(0, 5).map((x) => (
            <Link key={x.id} to={`/admin/enquiries/${x.id}`} className="flex items-center justify-between gap-3 border-t border-white/5 py-2.5 hover:bg-white/5">
              <span className="min-w-0 truncate"><span className="text-white">{x.name}</span> <span className="text-stone-400 text-sm">{x.type === 'quote' ? 'Quote request' : 'Contact'}</span></span>
              <EnquiryBadge s={x.status} />
            </Link>
          ))}
          {e.data && !enquiries.length && <p className="text-sm text-stone-500">No enquiries yet.</p>}
        </section>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- orders
const OrdersList = () => {
  const { passcode } = useAdmin();
  const { data, error, reload } = useAdminGet<{ orders: StoredOrder[]; storeConfigured: boolean; mailConfigured: boolean }>('/api/admin/orders');
  const [confirmDelete, setConfirmDelete] = useState('');
  const remove = async (id: string) => {
    await adminFetch(passcode, `/api/admin/orders?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    setConfirmDelete('');
    reload();
  };
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-white">Orders</h1>
      <SetupNotice store={data?.storeConfigured} mail={data?.mailConfigured} />
      {error && <ErrorNote msg={error} />}
      <div className="overflow-x-auto rounded-xl border border-white/10">
        <table className="w-full text-sm">
          <thead className="bg-[#17191C] text-left text-stone-400">
            <tr><th className="p-3">Order</th><th className="p-3">Customer</th><th className="p-3 text-right">Amount</th><th className="p-3">Status</th><th className="p-3">Placed</th><th className="p-3"><span className="sr-only">Actions</span></th></tr>
          </thead>
          <tbody>
            {(data?.orders ?? []).map((o) => (
              <tr key={o.orderNumber} className="border-t border-white/5 hover:bg-white/5">
                <td className="p-3"><Link to={`/admin/orders/${o.orderNumber}`} className="font-mono text-white underline-offset-2 hover:underline">{o.orderNumber}</Link>{o.channel === 'whatsapp' && <MessageCircle className="inline w-3.5 h-3.5 ml-1.5 text-emerald-400" aria-label="WhatsApp" />}</td>
                <td className="p-3"><div className="text-white">{o.customerName}</div><div className="text-stone-500 text-xs">{o.customerEmail}</div></td>
                <td className="p-3 text-right tabular-nums text-white">{money(o.amountDue)}</td>
                <td className="p-3"><OrderBadge s={o.status} /></td>
                <td className="p-3 text-stone-400 whitespace-nowrap">{fmtDate(o.createdAt)}</td>
                <td className="p-3 text-right whitespace-nowrap">
                  {confirmDelete === o.orderNumber ? (
                    <span className="inline-flex gap-2">
                      <button type="button" onClick={() => remove(o.orderNumber)} className="text-rose-300 font-semibold cursor-pointer">Delete</button>
                      <button type="button" onClick={() => setConfirmDelete('')} className="text-stone-400 cursor-pointer">Cancel</button>
                    </span>
                  ) : (
                    <button type="button" onClick={() => setConfirmDelete(o.orderNumber)} aria-label={`Delete order ${o.orderNumber}`} className="text-stone-500 hover:text-rose-300 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                  )}
                </td>
              </tr>
            ))}
            {data && !data.orders.length && <tr><td colSpan={6} className="p-6 text-center text-stone-500">No orders yet. Invoice orders from checkout appear here.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const OrderDetail = () => {
  const { id = '' } = useParams();
  const { data, error } = useAdminGet<{ order: StoredOrder }>(`/api/admin/orders?id=${encodeURIComponent(id)}`);
  const o = data?.order;
  return (
    <div className="space-y-5">
      <Link to="/admin/orders" className="inline-flex items-center gap-1.5 text-sm text-stone-400 hover:text-white"><ArrowLeft className="w-4 h-4" /> Orders</Link>
      {error && <ErrorNote msg={error} />}
      {o && (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold text-white font-mono">{o.orderNumber}</h1>
            <OrderBadge s={o.status} />
            <Link to={`/admin/orders/${o.orderNumber}/send-payment`} className={`${primaryBtn} ml-auto`} style={{ background: ACCENT }}>
              <Send className="w-4 h-4" /> {o.paymentDetails ? 'Resend payment details' : 'Send payment details'}
            </Link>
          </div>
          {o.status === 'payment-confirmed' && (
            <p className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-200">
              <CheckCircle2 className="w-4 h-4" /> The customer uploaded a payment confirmation {fmtDate(o.paymentConfirmedAt)} (check your inbox for the attachment). Confirm the money has cleared before dispatching.
            </p>
          )}
          <div className="grid gap-4 md:grid-cols-2">
            <section className={card}>
              <h2 className="font-bold text-white mb-3">Customer</h2>
              <p className="text-white">{o.customerName}</p>
              <p><a href={`mailto:${o.customerEmail}`} className="underline" style={{ color: ACCENT }}>{o.customerEmail}</a></p>
              <p className="text-stone-300">{o.customerPhone}</p>
              {o.production && <p className="text-stone-400 text-sm mt-2">Production: {o.production}</p>}
              <p className="text-stone-400 text-sm mt-2">Ship to: {o.address}</p>
            </section>
            <section className={card}>
              <h2 className="font-bold text-white mb-3">Payment</h2>
              <p className="text-3xl font-bold text-white tabular-nums">{money(o.amountDue)}</p>
              <p className="text-stone-400 text-sm">{o.paymentMethod} · placed {fmtDate(o.createdAt)} via {o.channel === 'whatsapp' ? 'WhatsApp' : 'checkout'}</p>
              {o.paymentDetails && (
                <div className="mt-3 text-sm">
                  <p className="text-stone-400">Details sent {fmtDate(o.paymentDetails.sentAt)}:</p>
                  {o.paymentDetails.fields.map((f) => <p key={f.label + f.value}><span className="text-stone-400">{f.label}:</span> <span className="font-mono text-white">{f.value}</span></p>)}
                </div>
              )}
            </section>
          </div>
          <section className={card}>
            <h2 className="font-bold text-white mb-3">Items</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <tbody>
                  {o.items.map((i, n) => (
                    <tr key={n} className="border-t border-white/5"><td className="py-2 pr-3"><div className="text-white">{i.name}</div><div className="text-stone-500 text-xs">{i.variant} × {i.quantity}</div></td><td className="py-2 text-right tabular-nums">{money(i.lineTotal)}</td></tr>
                  ))}
                  {!!o.discount && <tr className="border-t border-white/5"><td className="py-2 text-stone-400">Crypto discount (5%)</td><td className="py-2 text-right text-emerald-300 tabular-nums">−{money(o.discount)}</td></tr>}
                  <tr className="border-t border-white/5"><td className="py-2 text-stone-400">Shipping</td><td className="py-2 text-right">{o.shipping === 0 ? 'Free' : money(o.shipping)}</td></tr>
                  <tr className="border-t border-white/10 font-bold text-white"><td className="py-2">Total</td><td className="py-2 text-right tabular-nums">{money(o.amountDue)}</td></tr>
                </tbody>
              </table>
            </div>
            {o.notes && <p className="mt-3 text-sm text-stone-300">Notes: {o.notes}</p>}
          </section>
        </>
      )}
    </div>
  );
};

const waDigits = (phone: string) => phone.replace(/\D/g, '');

const SendPayment = () => {
  const { id = '' } = useParams();
  const { passcode } = useAdmin();
  const navigate = useNavigate();
  const { data, error } = useAdminGet<{ order: StoredOrder }>(`/api/admin/orders?id=${encodeURIComponent(id)}`);
  const o = data?.order;
  const [methodId, setMethodId] = useState(DEFAULT_METHOD_ID);
  const [detail, setDetail] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');

  // Start from what was already sent, else the method the customer chose at checkout (crypto
  // wallets pre-fill from config).
  useEffect(() => {
    if (!o) return;
    if (o.paymentDetails) {
      setMethodId(o.paymentDetails.methodId);
      setDetail(o.paymentDetails.fields.map((f) => `${f.label}: ${f.value}`).join('\n'));
    } else {
      const m = findMethod(o.paymentMethodId);
      setMethodId(m.id);
      setDetail(m.detail ?? '');
    }
  }, [o]);

  // Switching method swaps in that method's preset details, unless the admin has typed their own.
  const changeMethod = (id: string) => {
    const presets = REPLY.paymentMethods.flatMap((m) => (m.detail ? [m.detail] : []));
    if (!detail.trim() || presets.some((p) => detail.startsWith(p))) setDetail(findMethod(id).detail ?? '');
    setMethodId(id);
  };
  const needsAmount = CRYPTO_METHOD_IDS.includes(methodId) && !/^amount\s*:/im.test(detail);

  const fields = parsePaymentDetail(detail);
  const parts = o ? paymentMethodParts(methodId, o.amountDue, o.orderNumber) : null;
  const terms = o ? paymentTermsLines(o.orderNumber) : [];
  const waText = o && parts
    ? [`*${SITE_NAME}*`, '', `Hi ${o.customerName}, here are the payment details for order ${o.orderNumber}: ${money(o.amountDue)} due.`, '', parts.opening, ...fields.map((f) => `${f.label}: ${f.value}`), parts.closing, '', ...terms.map((t) => `- ${t}`)].join('\n')
    : '';

  const send = async () => {
    setSending(true);
    setSendError('');
    try {
      await adminFetch(passcode, '/api/admin/send-payment-email', { method: 'POST', body: JSON.stringify({ orderNumber: id, methodId, detail }) });
      navigate(`/admin/orders/${id}`);
    } catch (e) {
      setSendError((e as Error).message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-5">
      <Link to={`/admin/orders/${id}`} className="inline-flex items-center gap-1.5 text-sm text-stone-400 hover:text-white"><ArrowLeft className="w-4 h-4" /> Order {id}</Link>
      <h1 className="text-2xl font-bold text-white">Send payment details</h1>
      {error && <ErrorNote msg={error} />}
      {o && parts && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className={`${card} space-y-4`}>
            <p className="text-sm text-stone-400">To {o.customerName} ({o.customerEmail}) · <span className="text-white font-semibold">{money(o.amountDue)}</span> due</p>
            <label className="block">
              <span className="block text-xs text-stone-400 mb-1">Payment method</span>
              <select id="payment-method" value={methodId} onChange={(e) => changeMethod(e.target.value)} className="w-full rounded-lg border border-white/15 bg-[#0f1012] px-3 py-2.5 text-white">
                {REPLY.paymentMethods.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="block text-xs text-stone-400 mb-1">Payment details (one per line, "Label: value")</span>
              <textarea
                id="payment-detail"
                rows={7}
                value={detail}
                onChange={(e) => setDetail(e.target.value)}
                placeholder={'Account name: Your Business Pty Ltd\nBSB: 000-000\nAccount number: 00000000'}
                className="w-full rounded-lg border border-white/15 bg-[#0f1012] px-3 py-2.5 font-mono text-sm text-white"
              />
            </label>
            {o.paymentMethodId && o.paymentMethodId !== methodId && (
              <p className="text-xs text-amber-200">The customer chose {findMethod(o.paymentMethodId).label} at checkout.</p>
            )}
            {needsAmount && (
              <p className="text-xs text-amber-200">Add the exact coin amount at today's rate on its own line, e.g. <span className="font-mono">Amount: 0.00213 BTC</span>, so the customer sends the right figure.</p>
            )}
            {sendError && <ErrorNote msg={sendError} />}
            <button type="button" onClick={send} disabled={sending || !fields.length} className={`${primaryBtn} w-full`} style={{ background: ACCENT }}>
              <Send className="w-4 h-4" /> {sending ? 'Sending…' : `Email payment details to ${o.customerEmail}`}
            </button>
            {REPLY.channels.whatsapp && o.customerPhone && (
              <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 space-y-2 text-sm">
                <p className="text-emerald-200 font-semibold">Also send on WhatsApp</p>
                <div className="flex flex-wrap gap-2">
                  <a href={`https://wa.me/${waDigits(o.customerPhone)}?text=${encodeURIComponent(waText)}`} target="_blank" rel="noopener" className={ghostBtn}>Open WhatsApp</a>
                  <button type="button" onClick={() => navigator.clipboard?.writeText(waText).catch(() => {})} className={ghostBtn}>Copy message</button>
                </div>
              </div>
            )}
          </div>
          <div className={`${card} space-y-3`}>
            <h2 className="text-xs font-bold uppercase tracking-wider text-stone-400">Customer sees</h2>
            <p className="text-white">{parts.opening}</p>
            {fields.map((f, n) => (
              <div key={n} className="rounded-lg border border-white/10 px-3 py-2">
                <div className="text-[11px] uppercase tracking-wider text-stone-400">{f.label}</div>
                <div className="font-mono text-white break-all">{f.value}</div>
              </div>
            ))}
            {!fields.length && <p className="text-sm text-stone-500">Paste the details on the left to preview each copyable field.</p>}
            <p className="text-white">{parts.closing}</p>
            <ul className="list-disc pl-5 text-sm text-stone-400 space-y-1">{terms.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
        </div>
      )}
    </div>
  );
};

// ---------------------------------------------------------------- enquiries
const FILTERS = ['all', 'contact', 'quote', 'new', 'replied'] as const;

const EnquiriesList = () => {
  const { data, error } = useAdminGet<{ enquiries: StoredEnquiry[] }>('/api/admin/enquiries');
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('all');
  const rows = (data?.enquiries ?? []).filter((e) => filter === 'all' || e.type === filter || e.status === filter);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-white">Enquiries</h1>
      {error && <ErrorNote msg={error} />}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter enquiries">
        {FILTERS.map((f) => (
          <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)} className={`rounded-full px-3 py-1.5 text-sm font-semibold capitalize cursor-pointer ${filter === f ? 'text-white' : 'border border-white/15 text-stone-400 hover:text-white'}`} style={filter === f ? { background: ACCENT } : undefined}>
            {f === 'quote' ? 'Quotes' : f}
          </button>
        ))}
      </div>
      <div className="space-y-2">
        {rows.map((e) => (
          <Link key={e.id} to={`/admin/enquiries/${e.id}`} className={`${card} block hover:border-white/25`}>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-white">{e.name}</span>
              <span className="text-sm text-stone-400">{e.email}</span>
              <span className="text-xs text-stone-500">{e.type === 'quote' ? 'Quote request' : 'Contact'} · {fmtDate(e.createdAt)}</span>
              <span className="ml-auto"><EnquiryBadge s={e.status} /></span>
            </div>
            <p className="mt-1 text-sm text-stone-400 line-clamp-2">{e.message}</p>
          </Link>
        ))}
        {data && !rows.length && <p className="text-sm text-stone-500">No enquiries here.</p>}
      </div>
    </div>
  );
};

const EnquiryDetail = () => {
  const { id = '' } = useParams();
  const { passcode } = useAdmin();
  const navigate = useNavigate();
  const { data, error, reload } = useAdminGet<{ enquiry: StoredEnquiry }>(`/api/admin/enquiries?id=${encodeURIComponent(id)}`);
  const e = data?.enquiry;
  const [reply, setReply] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const send = async () => {
    setBusy(true);
    setMsg(null);
    try {
      await adminFetch(passcode, '/api/admin/reply-enquiry', { method: 'POST', body: JSON.stringify({ id, message: reply }) });
      setReply('');
      setMsg({ ok: true, text: `Reply sent to ${e?.email}.` });
      reload();
    } catch (err) {
      setMsg({ ok: false, text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };
  const remove = async () => {
    await adminFetch(passcode, `/api/admin/enquiries?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    navigate('/admin/enquiries');
  };

  return (
    <div className="space-y-5">
      <Link to="/admin/enquiries" className="inline-flex items-center gap-1.5 text-sm text-stone-400 hover:text-white"><ArrowLeft className="w-4 h-4" /> Enquiries</Link>
      {error && <ErrorNote msg={error} />}
      {e && (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold text-white">{e.name}</h1>
            <EnquiryBadge s={e.status} />
            <span className="text-sm text-stone-400">{e.type === 'quote' ? 'Quote request' : 'Contact form'} · {fmtDate(e.createdAt)}</span>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <section className={card}>
              <h2 className="font-bold text-white mb-2">Contact</h2>
              <p><a href={`mailto:${e.email}`} className="underline" style={{ color: ACCENT }}>{e.email}</a></p>
              {e.phone && <p className="text-stone-300">{e.phone}</p>}
              {Object.entries(e.meta ?? {}).map(([k, v]) => <p key={k} className="text-sm"><span className="text-stone-400 capitalize">{k}:</span> {v}</p>)}
            </section>
            <section className={card}>
              <h2 className="font-bold text-white mb-2">Message</h2>
              <p className="whitespace-pre-wrap text-stone-200">{e.message}</p>
            </section>
          </div>
          <section className={`${card} space-y-3`}>
            <h2 className="font-bold text-white">Reply by email</h2>
            <textarea id="enquiry-reply" rows={7} value={reply} onChange={(ev) => setReply(ev.target.value)} placeholder={`Hi ${e.name.split(' ')[0]},`} className="w-full rounded-lg border border-white/15 bg-[#0f1012] px-3 py-2.5 text-white" />
            {msg && (msg.ok ? <p className="text-sm text-emerald-300">{msg.text}</p> : <ErrorNote msg={msg.text} />)}
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={send} disabled={busy || !reply.trim()} className={primaryBtn} style={{ background: ACCENT }}><Send className="w-4 h-4" /> {busy ? 'Sending…' : 'Send reply'}</button>
              {confirmDelete ? (
                <>
                  <button type="button" onClick={remove} className={`${btn} border border-rose-500/40 text-rose-300`}>Delete enquiry</button>
                  <button type="button" onClick={() => setConfirmDelete(false)} className={ghostBtn}>Cancel</button>
                </>
              ) : (
                <button type="button" onClick={() => setConfirmDelete(true)} className={ghostBtn}><Trash2 className="w-4 h-4" /> Delete</button>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
};
