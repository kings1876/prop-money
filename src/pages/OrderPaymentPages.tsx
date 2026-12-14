import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Upload, AlertTriangle } from 'lucide-react';
import { CopyField } from '../components/CopyField';
import { money } from '../lib/order';
import { ORDERS_EMAIL } from '../lib/leads';

// Customer-facing pages linked from the payment-details email (order number = access token).
// Not indexed: robots.txt disallows /order/ and SeoManager marks them noindex.

interface Details {
  orderNumber: string;
  ready: boolean;
  amountDue?: number;
  method?: string;
  opening?: string;
  closing?: string;
  fields?: { label: string; value: string }[];
  terms?: string[];
  paymentConfirmed?: boolean;
}

const Shell: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="py-10 bg-[#0B132B] min-h-screen text-slate-200">
    <div className="max-w-xl mx-auto px-4 space-y-6">
      <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">{title}</h1>
      {children}
    </div>
  </div>
);

export const PaymentDetailsPage: React.FC = () => {
  const [params] = useSearchParams();
  const id = params.get('id') || '';
  const [data, setData] = useState<Details | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`/api/order/payment-details?id=${encodeURIComponent(id)}`)
      .then(async (r) => (r.ok ? setData(await r.json()) : setError(r.status === 404 ? 'We could not find that order.' : 'This link is not valid.')))
      .catch(() => setError('We could not load your payment details. Please try again.'));
  }, [id]);

  return (
    <Shell title={`Payment details${id ? ` for ${id}` : ''}`}>
      {error && <p className="flex gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200"><AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />{error} Email <span className="font-semibold">{ORDERS_EMAIL}</span> and we'll help.</p>}
      {!data && !error && <p className="text-slate-400">Loading…</p>}
      {data && !data.ready && <p className="rounded-xl border border-slate-700 bg-[#0E162F] p-4 text-sm">We haven't sent the payment details for this order yet. You'll receive them by email shortly.</p>}
      {data?.ready && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-[#0E162F] p-5">
            <div className="text-xs uppercase tracking-wider text-slate-400">Amount due</div>
            <div className="text-3xl font-extrabold text-white tabular-nums">{money(data.amountDue ?? 0)}</div>
            <div className="text-sm text-slate-400">{data.method}</div>
          </div>
          {data.paymentConfirmed && <p className="flex gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-200"><CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />We've received your payment confirmation. We'll dispatch once it clears.</p>}
          <p>{data.opening}</p>
          <div className="space-y-2">{data.fields?.map((f) => <CopyField key={f.label + f.value} label={f.label} value={f.value} />)}</div>
          <p>{data.closing}</p>
          <ul className="list-disc pl-5 space-y-1 text-sm text-slate-400">{data.terms?.map((t) => <li key={t}>{t}</li>)}</ul>
          <Link to={`/order/confirm-payment?id=${encodeURIComponent(data.orderNumber)}`} className="inline-flex items-center gap-2 rounded-lg bg-amber-400 hover:bg-amber-300 px-5 py-3 text-sm font-bold text-slate-950">
            <Upload className="w-4 h-4" /> I've paid: upload confirmation
          </Link>
        </div>
      )}
    </Shell>
  );
};

export const ConfirmPaymentPage: React.FC = () => {
  const [params] = useSearchParams();
  const id = params.get('id') || '';
  const [file, setFile] = useState<File | null>(null);
  const [note, setNote] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return setError('Choose a screenshot or PDF of your payment.');
    if (file.size > 4 * 1024 * 1024) return setError('That file is over 4MB. Please upload a smaller screenshot.');
    setState('sending');
    setError('');
    const form = new FormData();
    form.append('id', id);
    form.append('note', note);
    form.append('file', file);
    try {
      const res = await fetch('/api/order/confirm-payment', { method: 'POST', body: form });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Upload failed.');
      setState('done');
    } catch (err) {
      setError((err as Error).message);
      setState('idle');
    }
  };

  return (
    <Shell title={`Confirm payment${id ? ` for ${id}` : ''}`}>
      {state === 'done' ? (
        <p className="flex gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-200"><CheckCircle2 className="w-5 h-5 shrink-0" />Thanks, we've received your confirmation. We'll dispatch your order as soon as the payment clears.</p>
      ) : (
        <form onSubmit={submit} className="space-y-4 rounded-2xl border border-slate-800 bg-[#0E162F] p-5">
          <p className="text-sm text-slate-300">Upload a screenshot or PDF of your payment receipt (JPG, PNG, WebP, HEIC or PDF, up to 4MB).</p>
          <label className="block">
            <span className="block text-xs text-slate-400 mb-1">Payment receipt *</span>
            <input id="payment-file" type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,application/pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="block w-full text-sm text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-amber-400 file:px-4 file:py-2 file:font-bold file:text-slate-950" />
          </label>
          <label className="block">
            <span className="block text-xs text-slate-400 mb-1">Note (optional)</span>
            <textarea id="payment-note" rows={3} value={note} onChange={(e) => setNote(e.target.value)} className="w-full rounded-lg bg-[#0B132B] border border-slate-700 px-3 py-2.5 text-sm text-white" />
          </label>
          {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}
          <button type="submit" disabled={state === 'sending'} className="inline-flex items-center gap-2 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-60 px-5 py-3 text-sm font-bold text-slate-950 cursor-pointer">
            <Upload className="w-4 h-4" /> {state === 'sending' ? 'Uploading…' : 'Send confirmation'}
          </button>
        </form>
      )}
    </Shell>
  );
};
