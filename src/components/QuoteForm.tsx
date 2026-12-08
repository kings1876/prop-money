import React, { useState } from 'react';
import { Send, CheckCircle2, Mail } from 'lucide-react';
import { sendLead, ORDERS_EMAIL } from '../lib/leads';

interface QuoteFormProps {
  heading: string;
  text: string;
  source: string; // where the lead came from, e.g. the blog post slug
}

const inputClass =
  'w-full rounded-lg bg-[#0B132B] border border-slate-700 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400';

// Inline "free quote" lead form used in blog posts.
export const QuoteForm: React.FC<QuoteFormProps> = ({ heading, text, source }) => {
  const [form, setForm] = useState({ name: '', email: '', phone: '', organisation: '', needs: '', deadline: '' });
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [k]: e.target.value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    const { sent } = await sendLead('quote', `Free quote request from ${form.name} (${source})`, {
      from_name: form.name,
      email: form.email,
      phone: form.phone || '-',
      organisation: form.organisation || '-',
      requirements: form.needs,
      needed_by: form.deadline || '-',
      inquiry_type: 'bulk-quote',
      source_page: `/blog/${source}`
    });
    setStatus(sent ? 'sent' : 'failed');
  };

  return (
    <section aria-labelledby={`quote-${source}`} className="not-prose rounded-2xl border border-amber-500/40 bg-gradient-to-br from-[#121B38] to-[#0A0F22] p-6 sm:p-8 my-10">
      <span className="text-[11px] uppercase tracking-widest font-bold text-amber-400">Free quote · reply within business hours (AEST)</span>
      <h2 id={`quote-${source}`} className="font-display text-xl sm:text-2xl font-bold text-white mt-1">{heading}</h2>
      <p className="text-sm text-slate-300 mt-2">{text}</p>

      {status === 'sent' ? (
        <div className="mt-6 flex items-start gap-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-4 text-sm text-emerald-200">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <p>Thanks, {form.name}. Your quote request is in, and we will reply to {form.email}.</p>
        </div>
      ) : status === 'failed' ? (
        <div className="mt-6 flex items-start gap-3 rounded-xl bg-amber-500/10 border border-amber-500/30 p-4 text-sm text-amber-100">
          <Mail className="w-5 h-5 shrink-0" />
          <p>
            We could not send the form just now. Please email your request to{' '}
            <a className="font-semibold underline" href={`mailto:${ORDERS_EMAIL}?subject=${encodeURIComponent('Free quote request')}`}>{ORDERS_EMAIL}</a>{' '}
            and we will quote it straight away.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="block">
            <span className="block text-xs text-slate-400 mb-1">Name *</span>
            <input required autoComplete="name" value={form.name} onChange={set('name')} className={inputClass} />
          </label>
          <label className="block">
            <span className="block text-xs text-slate-400 mb-1">Email *</span>
            <input required type="email" autoComplete="email" value={form.email} onChange={set('email')} className={inputClass} />
          </label>
          <label className="block">
            <span className="block text-xs text-slate-400 mb-1">Phone</span>
            <input type="tel" autoComplete="tel" value={form.phone} onChange={set('phone')} className={inputClass} />
          </label>
          <label className="block">
            <span className="block text-xs text-slate-400 mb-1">Production or organisation</span>
            <input autoComplete="organization" value={form.organisation} onChange={set('organisation')} className={inputClass} />
          </label>
          <label className="block sm:col-span-2">
            <span className="block text-xs text-slate-400 mb-1">What do you need? *</span>
            <textarea
              required
              rows={3}
              value={form.needs}
              onChange={set('needs')}
              placeholder="e.g. briefcase scene, $500,000 in $100 AUD notes, plus a counting close-up"
              className={inputClass}
            />
          </label>
          <label className="block">
            <span className="block text-xs text-slate-400 mb-1">Needed by</span>
            <input type="date" value={form.deadline} onChange={set('deadline')} className={inputClass} />
          </label>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={status === 'sending'}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-60 px-5 py-3 text-sm font-bold text-slate-950 transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
              {status === 'sending' ? 'Sending…' : 'Get my free quote'}
            </button>
          </div>
        </form>
      )}
    </section>
  );
};
