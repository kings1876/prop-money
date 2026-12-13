// Keyword map: one primary keyword per page (no two pages share a primary), supporting keywords,
// and the title / meta description / H1 that target them. Source research: docs/keywords-merged.csv
// (Semrush AU/US/UK + OpenSEO AU). Read by src/lib/seo.ts (head tags + prerender), the page
// components (visible H1s), scripts/seo-check.ts (validation) and scripts/keyword-report.ts
// (generates docs/keyword-map.md).
//
// Rules (WebForge): title <= 60 chars with the primary keyword near the start; meta description
// 120-158 chars containing the primary keyword; exactly one H1 per page containing the primary
// keyword. "fake"/"counterfeit" phrasing never appears in titles, descriptions or H1s (ad-policy
// and compliance risk) - where people search that way, it is used in body copy only, framed as
// prop money.
import { CurrencyCategory, Product } from '../types';

export interface PageKeywords {
  primary: string;
  secondary: string[];
  title: string;
  description: string;
  h1: string;
  /** Body-copy-only search phrases (e.g. "fake ... prop"), kept out of title/description/H1. */
  bodyOnly?: string[];
}

export const STATIC_KEYWORDS: Record<string, PageKeywords> = {
  '/': {
    primary: 'prop money australia',
    secondary: ['prop money', 'au prop money', 'realistic prop money', 'film prop money', 'movie money', 'prop money that looks real'],
    title: 'Prop Money Australia | Realistic Prop Notes for Film & TV',
    description: 'Prop money Australia-wide for film, TV, theatre and music videos. Realistic prop notes in AUD, USD, EUR, GBP and CAD, one-sided and marked PROP COPY.',
    h1: 'Prop Money Australia for Film, TV & Theatre'
  },
  '/shop': {
    primary: 'prop money for sale',
    secondary: ['buy prop money', 'prop money stacks', 'movie money for sale', 'realistic prop money for sale', 'best prop money for sale', 'prop money sale'],
    bodyOnly: ['fake money for movies', 'fake money for sale', 'buy fake money'],
    title: 'Prop Money for Sale | Buy Prop Money Stacks Online',
    description: 'Prop money for sale in Australia. Buy prop money stacks in Australian, US, Euro, British and Canadian notes, marked PROP COPY. From $39, tracked shipping.',
    h1: 'Prop Money for Sale'
  },
  '/blog': {
    primary: 'prop money guides',
    secondary: ['prop money tips', 'how to use prop money', 'cash scene staging'],
    title: 'Prop Money Guides for Film, TV & Theatre Productions',
    description: 'Prop money guides for filmmakers and prop masters: Australian legal rules, staging cash scenes, budgeting for props and using prop notes for training.',
    h1: 'Prop Money Guides for Film & TV Productions'
  },
  '/about': {
    primary: 'australia prop money',
    secondary: ['film prop money supplier', 'prop money company australia', 'australian prop money supplier'],
    title: 'About Australia Prop Money | Film & TV Prop Money Supplier',
    description: 'About Australia Prop Money, the Australian supplier of one-sided, 75% scale prop money for film, TV, theatre, photography and cash-handling training.',
    h1: 'About Australia Prop Money: Compliant Prop Currency for Film & TV'
  },
  '/contact': {
    primary: 'prop money wholesale',
    secondary: ['bulk prop money', 'custom prop money', 'prop money bulk order', 'production prop money quote'],
    title: 'Contact Us | Prop Money Wholesale & Custom Orders',
    description: 'Contact Australia Prop Money for prop money wholesale pricing, custom bank straps, bulk production quotes and invoice payment for film and TV crews.',
    h1: 'Contact Us for Prop Money Wholesale & Custom Orders'
  },
  '/faq': {
    primary: 'what is prop money',
    secondary: ['prop money meaning', 'whats prop money', 'what is prop money used for', 'how much does prop money cost', 'where to buy prop money', 'prop money faq'],
    title: 'What Is Prop Money? Prop Money FAQ | Australia Prop Money',
    description: 'What is prop money, what is it used for and how much does it cost? Answers on legality, PROP COPY markings, shipping times, payment and pack sizes.',
    h1: 'Prop Money FAQ: What Is Prop Money and How Is It Used?'
  },
  '/compliance': {
    primary: 'rba compliant prop money',
    secondary: ['prop money australia laws', 'legal prop money', 'prop money reproduction rules', 'crimes currency act prop money'],
    title: 'RBA-Compliant Prop Money | Australian Reproduction Rules',
    description: 'RBA compliant prop money explained: how our notes follow the Crimes (Currency) Act 1981 and RBA reproduction rules. One-sided, 75% scale, marked PROP COPY.',
    h1: 'RBA Compliant Prop Money: Australian Reproduction Rules'
  },
  '/shipping': {
    primary: 'prop money shipping australia',
    secondary: ['prop money delivery', 'tracked shipping', 'same day dispatch'],
    title: 'Prop Money Shipping Australia | Tracked Delivery Times',
    description: 'Prop money shipping across Australia: free tracked delivery on every order (minimum order $250), same-day dispatch before 2pm AEST, 1 to 4 days in transit.',
    h1: 'Prop Money Shipping Across Australia'
  },
  '/refund': {
    primary: 'prop money refund policy',
    secondary: ['returns', 'damaged order', 'order cancellation'],
    title: 'Prop Money Refund & Return Policy | Australia Prop Money',
    description: 'Our prop money refund policy: what to do if an order arrives damaged, how to cancel before dispatch, and why props used on set cannot be returned.',
    h1: 'Prop Money Refund & Return Policy'
  },
  '/privacy': {
    primary: 'privacy policy',
    secondary: [],
    title: 'Privacy Policy | Australia Prop Money',
    description: 'Our privacy policy explains how Australia Prop Money collects, uses and protects your personal information when you browse, order or contact us.',
    h1: 'Privacy Policy'
  },
  '/terms': {
    primary: 'terms & conditions',
    secondary: [],
    title: 'Terms & Conditions | Australia Prop Money',
    description: 'Terms and conditions for buying prop money from Australia Prop Money, including permitted uses, orders, payment, shipping and liability for props.',
    h1: 'Terms & Conditions'
  }
};

export const CATEGORY_KEYWORDS: Record<CurrencyCategory, PageKeywords & { intro: string }> = {
  'Australian Dollars': {
    primary: 'australian prop money',
    secondary: ['aud prop money', 'australian prop money for sale', 'prop australian money', 'aus prop money', 'prop money au'],
    bodyOnly: ['fake australian money prop', 'realistic fake money australia'],
    title: 'Australian Prop Money | AUD Prop Notes $10 to $100',
    description: 'Australian prop money for sale: $10, $20, $50 and $100 AUD prop notes that read as real cash on camera. One-sided, 75% scale and marked PROP COPY. From $39.',
    h1: 'Australian Prop Money (AUD Prop Notes)',
    intro: 'Australian prop money for film, TV, theatre, music videos and training. These AUD prop notes are printed one side only at 75% scale with a large red PROP COPY marking, following Reserve Bank of Australia reproduction guidelines. Searching for fake Australian money props, or realistic fake money Australia-wide for a shoot? These compliant prop notes are what productions use instead.'
  },
  'US Dollars': {
    primary: 'american prop money',
    secondary: ['us prop money', 'prop american money', 'prop bills', 'prop money 100s', 'movie money'],
    title: 'American Prop Money | US Dollar Prop Bills $1 to $100',
    description: 'American prop money for film, TV and music videos: US dollar prop bills in $1, $5, $10, $20, $50 and $100 stacks. One-sided, 75% scale, marked PROP COPY.',
    h1: 'American Prop Money (US Dollar Prop Bills)',
    intro: 'American prop money for heist scenes, music videos and productions set in the United States. Every US dollar prop bill is one-sided, 75% scale and carries a large PROP COPY marking, so it reads as cash on camera without imitating real currency.'
  },
  Euro: {
    primary: 'euro prop money',
    secondary: ['prop money euro', 'prop money euros', 'euro prop notes'],
    title: 'Euro Prop Money | €5 to €500 Prop Notes for Film & TV',
    description: 'Euro prop money for European-set film, TV and photo shoots: €5 to €500 prop notes with architecture designs. One-sided, 75% scale and marked PROP COPY.',
    h1: 'Euro Prop Money (€5–€500 Prop Notes)',
    intro: 'Euro prop money from €5 to €500 with European architecture designs, for productions set anywhere in the eurozone. Each euro prop note is one-sided, 75% scale and clearly marked PROP COPY.'
  },
  'British Pounds': {
    primary: 'british prop money',
    secondary: ['prop notes uk', 'uk prop notes', 'prop uk money', 'prop money uk pounds', 'prop money sterling', 'prop notes'],
    title: 'British Prop Money | UK Prop Notes £5 to £50',
    description: 'British prop money for UK-set film, TV and theatre: £5, £10, £20 and £50 UK prop notes with a Westminster design. One-sided, 75% scale, marked PROP COPY.',
    h1: 'British Prop Money (UK Prop Notes)',
    intro: 'British prop money for London scenes and UK-set productions. These UK prop notes carry an original Westminster and Big Ben design and are one-sided, 75% scale and clearly marked PROP COPY.'
  },
  'Canadian Dollars': {
    primary: 'canadian prop money',
    secondary: ['prop money canada', 'cad prop money', 'canadian prop notes'],
    title: 'Canadian Prop Money | CAD Prop Notes $5 to $100',
    description: 'Canadian prop money for film and TV: $5 to $100 CAD prop notes with a mountain lake and maple leaf design. One-sided, 75% scale and marked PROP COPY.',
    h1: 'Canadian Prop Money (CAD Prop Notes)',
    intro: 'Canadian prop money for productions set in Canada. These CAD prop notes carry an original mountain lake and maple leaf design and are one-sided, 75% scale and clearly marked PROP COPY.'
  }
};

export const BLOG_KEYWORDS: Record<string, PageKeywords> = {
  'legal-guide-prop-money-australia-rba-compliance': {
    primary: 'is prop money legal in australia',
    secondary: ['is prop money illegal', 'is it illegal to have prop money', 'prop money vs real money', 'is prop money legal', 'crimes (currency) act 1981'],
    bodyOnly: ['what happens if caught with fake money'],
    title: 'Is Prop Money Legal in Australia? RBA Rules Explained',
    description: 'Is prop money legal in Australia? Yes, when used as a prop. What the Crimes (Currency) Act 1981 and RBA rules mean, plus a safe-handling checklist.',
    h1: 'Is Prop Money Legal in Australia? RBA Rules & the Crimes (Currency) Act 1981'
  },
  'how-directors-stage-million-dollar-cash-stacks-camera': {
    primary: 'prop money for films',
    secondary: ['stack of money prop', 'motion picture money prop', 'film cash scenes', 'money gun', 'realistic movie props'],
    title: 'Prop Money for Films: Staging Big Cash Stacks on Camera',
    description: 'Prop money for films: how many notes a $1,000,000 scene needs, full stacks vs layering, lighting without glare, money guns and cash continuity.',
    h1: 'Prop Money for Films: How Directors Stage $1,000,000 Cash Stacks on Camera'
  },
  'hollywood-secrets-stretching-prop-money-budget': {
    primary: 'best prop money',
    secondary: ['best prop money to buy', 'prop money cheap', 'blank filler prop money', 'indie film props', 'theatre stage props', 'buy movie prop'],
    title: 'Best Prop Money for Indie Films | Budget Sourcing Guide',
    description: 'How to choose the best prop money for indie films and theatre: what it should cost, full print vs blank filler, and 7 ways to stretch your budget.',
    h1: 'Best Prop Money for Indie Productions: Sourcing Props on a Budget'
  },
  'why-security-academies-use-polymer-prop-currency': {
    primary: 'polymer prop money',
    secondary: ['prop money for training', 'cash handling training money', 'bank teller training notes', 'play money', 'australian play money'],
    title: 'Polymer Prop Money for Cash-Handling & Security Training',
    description: 'Why banks, retailers and security academies train with polymer prop money: cash-handling drills, play money vs prop money, and a till training kit.',
    h1: 'Polymer Prop Money for Training: Why Banks & Security Academies Use It'
  }
};

// ---------------------------------------------------------------- products
const CURRENCY_WORD: Record<string, string> = { AUD: 'Australian', USD: 'US Dollar', EUR: 'European', GBP: 'British', CAD: 'Canadian' };

/** Primary keyword per product, matched to the product name (e.g. "$100 AUD prop money"). */
export const productPrimary = (p: Product): string => {
  const d = `${p.currencySymbol.replace('C$', '$')}${p.denomination}`;
  if (p.currency === 'USD') return `${d} prop money bills`;
  if (p.currency === 'EUR') return `${d} euro prop money`;
  if (p.currency === 'GBP') return `${d} prop money`;
  return `${d} ${p.currency} prop money`; // AUD, CAD
};

export const productKeywords = (p: Product, defaultNotes: number, fromPrice: number): PageKeywords => {
  const d = p.denomination;
  const sym = p.currencySymbol.replace('C$', '$');
  const primary = productPrimary(p);
  const secondary: Record<string, string[]> = {
    AUD: [`australian ${sym}${d} prop notes`, `prop ${d} dollar note australia`, `${d} dollar prop money`],
    USD: [`prop ${d} dollar bills`, `${d} dollar prop money`, `prop money ${d} bills`, ...(d === 100 ? ['prop hundred dollar bills', 'prop money 100s', 'prop money 100 dollar bills', 'prop 100 bills'] : []), ...(d === 1 ? ['prop movie money gun'] : [])],
    EUR: [`${d} euro prop notes`, `€${d} prop notes`],
    GBP: [`£${d} prop notes`, `${d} pound prop notes`],
    CAD: [`canadian $${d} prop notes`, `${d} dollar canadian prop money`]
  };
  const titleCase = primary.replace(/\b([a-z])/g, (m) => m.toUpperCase()).replace(/\b(Aud|Cad|Usd)\b/g, (m) => m.toUpperCase());
  const title = `${titleCase} | ${CURRENCY_WORD[p.currency]} Prop Notes Stack`;
  const colour = p.colorScheme.label.toLowerCase();
  const base = `${titleCase} for film, TV and photo shoots: ${defaultNotes.toLocaleString('en-AU')} one-sided, 75% scale notes in ${colour}, marked PROP COPY. From $${fromPrice} AUD`;
  let description = `${base}, shipped Australia-wide.`;
  if (description.length > 158) description = `${base}.`;
  if (description.length < 120) description = `${base}. Min order $250, ships free.`;
  return { primary, secondary: secondary[p.currency] ?? [], title, description, h1: p.name };
};

/** Intro copy shown under the all-currencies shop grid (carries the /shop body-only phrases). */
export const SHOP_INTRO =
  'If you are looking for fake money for movies, or searching for fake money for sale for a shoot, prop money is what productions use: notes that read as cash on camera but are one-sided, 75% scale and marked PROP COPY. You can buy fake money props here in every major currency, from $39 a stack.';
