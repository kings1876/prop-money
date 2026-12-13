import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ShieldCheck, XCircle, ArrowRight } from 'lucide-react';
import { Product } from '../types';

interface ProductInfoTabsProps {
  product: Product;
}

const TABS = [
  { id: 'specs', label: 'Technical Specifications' },
  { id: 'compliance', label: 'Compliance & Legality' }
] as const;
type TabId = (typeof TABS)[number]['id'];

// Product page tabs. Both panels are always in the HTML (the inactive one is `hidden`), so the
// server-rendered page carries the full specs and compliance copy for search engines.
export const ProductInfoTabs: React.FC<ProductInfoTabsProps> = ({ product }) => {
  const [active, setActive] = useState<TabId>('specs');
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const defaultVariant = product.variants.find((v) => v.isDefault) ?? product.variants[0];
  const denomination = `${product.currencySymbol}${product.denomination} ${product.currency}`;

  const parameters: [string, string][] = [
    ['Denomination', denomination],
    ['Notes per stack', '100'],
    ['Smallest pack', `${defaultVariant.noteCount.toLocaleString()} notes (${defaultVariant.stagedValue} staged)`],
    ['Dimensions', product.specs.dimensions],
    ['Material', product.specs.material],
    ['Print', product.specs.printType],
    ['Legal marking', product.specs.legalMarkings],
    ['Strap', product.specs.strapType]
  ];

  // Arrow keys move between tabs (WAI-ARIA tabs pattern).
  const onKeyDown = (e: React.KeyboardEvent, index: number) => {
    const delta = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!delta) return;
    e.preventDefault();
    const next = (index + delta + TABS.length) % TABS.length;
    setActive(TABS[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <section aria-label="Product details" className="space-y-6">
      <div role="tablist" aria-label="Product details" className="flex gap-1 overflow-x-auto border-b border-slate-800">
        {TABS.map((tab, i) => (
          <button
            key={tab.id}
            ref={(el) => {
              tabRefs.current[i] = el;
            }}
            id={`tab-${tab.id}`}
            role="tab"
            type="button"
            aria-selected={active === tab.id}
            aria-controls={`panel-${tab.id}`}
            tabIndex={active === tab.id ? 0 : -1}
            onClick={() => setActive(tab.id)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={`-mb-px flex-1 sm:flex-none sm:whitespace-nowrap border-b-2 px-3 sm:px-6 py-3 text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
              active === tab.id ? 'border-amber-400 text-white' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Technical specifications */}
      <div
        id="panel-specs"
        role="tabpanel"
        aria-labelledby="tab-specs"
        hidden={active !== 'specs'}
        className="grid gap-8 lg:grid-cols-2 rounded-2xl border border-slate-800 bg-[#0E162F] p-6 sm:p-8"
      >
        <div className="space-y-4">
          <h2 className="font-display text-lg sm:text-xl font-bold text-white">Production highlights</h2>
          <ul className="space-y-3 text-sm text-slate-300">
            {product.features.map((feature) => (
              <li key={feature} className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-4 min-w-0">
          <h2 className="font-display text-lg sm:text-xl font-bold text-white">Product parameters</h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
            {parameters.map(([label, value]) => (
              <div key={label} className="border-b border-slate-800 py-3">
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{label}</dt>
                <dd className="mt-1 text-sm font-medium text-white">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* Compliance & legality */}
      <div
        id="panel-compliance"
        role="tabpanel"
        aria-labelledby="tab-compliance"
        hidden={active !== 'compliance'}
        className="grid gap-8 lg:grid-cols-2 rounded-2xl border border-slate-800 bg-[#0E162F] p-6 sm:p-8"
      >
        <div className="space-y-4">
          <h2 className="font-display text-lg sm:text-xl font-bold text-white">Why these {denomination} notes are legal props</h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Prop money is legal in Australia when it is made and used as a prop. Australian law, including the Crimes (Currency) Act 1981, targets notes that can be passed off as genuine. These notes are built so they cannot be:
          </p>
          <ul className="space-y-3 text-sm text-slate-300">
            <li className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span><strong className="text-white">75% scale:</strong> {product.specs.dimensions.replace(/\s*\(75% scale\)/, '')}, visibly smaller than a real note in the hand.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span><strong className="text-white">One-sided:</strong> printed on the face only, with a blank reverse.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span><strong className="text-white">Clearly marked:</strong> {product.specs.legalMarkings}.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span><strong className="text-white">No security features:</strong> no clear windows, holograms, raised print or other features of genuine banknotes.</span>
            </li>
          </ul>
        </div>
        <div className="space-y-4">
          <h2 className="font-display text-lg sm:text-xl font-bold text-white">Permitted use</h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            For film, TV, theatre, music videos, photography and cash-handling training only. Prop money is not legal tender.
          </p>
          <ul className="space-y-3 text-sm text-slate-300">
            {[
              'Never try to spend it or hand it to anyone who might think it is real.',
              'Never cut, cover or alter the PROP COPY marking on the notes.',
              'Keep it supervised on set and collect every note after each take.',
              'Include cash scenes in your location permit when filming in public.'
            ].map((rule) => (
              <li key={rule} className="flex items-start gap-2.5">
                <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
          <div className="flex flex-col sm:flex-row gap-3 pt-2 text-sm">
            <Link to="/compliance" className="inline-flex items-center gap-1.5 font-semibold text-amber-300 hover:text-amber-200">
              Our compliance standards <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/blog/legal-guide-prop-money-australia-rba-compliance"
              className="inline-flex items-center gap-1.5 font-semibold text-amber-300 hover:text-amber-200"
            >
              Is prop money legal in Australia? <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
          <p className="text-xs text-slate-400">General information, not legal advice.</p>
        </div>
      </div>
    </section>
  );
};
