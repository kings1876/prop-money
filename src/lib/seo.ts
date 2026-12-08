// Single source of truth for page titles, descriptions, canonical URLs and structured data.
// Used by the running app (SeoManager) and by the build-time prerender (scripts/prerender.ts).
import { PRODUCTS } from '../data/products';
import { BLOG_POSTS } from '../data/blog';
import { FAQS } from '../data/faqs';
import { CurrencyCategory, Product, BlogPost } from '../types';
import { SHIPPING_FLAT_AUD, FREE_SHIPPING_THRESHOLD_AUD } from './pricing';

// Change this one value when the custom domain goes live.
export const SITE_URL = 'https://prop-money.vercel.app';
export const SITE_NAME = 'Australia Prop Money';
const DEFAULT_IMAGE = '/products/photos/100-aud-prop-stack-10000.webp';

// Fill in from the live review platform (e.g. Trustpilot) once it is connected. While null, no
// rating markup is published, because star markup must match reviews visitors can verify.
export interface VerifiedRating { ratingValue: number; reviewCount: number; sourceUrl: string }
export const VERIFIED_RATING = null as VerifiedRating | null;

// ---------------------------------------------------------------- categories
export const CATEGORY_SLUGS: Record<CurrencyCategory, string> = {
  'Australian Dollars': 'australian-dollars',
  'US Dollars': 'us-dollars',
  Euro: 'euro',
  'British Pounds': 'british-pounds',
  'Canadian Dollars': 'canadian-dollars'
};

export const categoryPath = (category: string) =>
  category in CATEGORY_SLUGS ? `/shop/${CATEGORY_SLUGS[category as CurrencyCategory]}` : '/shop';

export const slugToCategory = (slug?: string): CurrencyCategory | undefined =>
  (Object.entries(CATEGORY_SLUGS) as [CurrencyCategory, string][]).find(([, s]) => s === slug)?.[0];

const CATEGORY_COPY: Record<CurrencyCategory, { title: string; description: string; intro: string }> = {
  'Australian Dollars': {
    title: 'Australian Prop Money – AUD Prop Notes for Sale ($10–$100)',
    description: 'Australian prop money for sale: $10, $20, $50 and $100 AUD prop notes that look realistic on camera. One-sided, 75% scale, marked PROP COPY. Stacks from $39, shipped Australia-wide.',
    intro: 'Australian dollar prop notes for film, TV, theatre, music videos and training. Every note is printed one side only at 75% scale with a large red PROP COPY marking, following Reserve Bank of Australia reproduction guidelines.'
  },
  'US Dollars': {
    title: 'US Prop Money – USD Movie Money Stacks ($1–$100)',
    description: 'US prop money for film, TV and music videos: USD movie money stacks in $1, $5, $10, $20, $50 and $100 bills. One-sided, 75% scale, marked PROP COPY. From $39 AUD, shipped in Australia.',
    intro: 'US dollar-style prop bills for heist scenes, music videos and productions set in America. One-sided, 75% scale, with a large PROP COPY marking on every bill.'
  },
  Euro: {
    title: 'Euro Prop Money – €5 to €500 Prop Notes for Film & TV',
    description: 'Euro prop money for European-set film, TV and photography. One-sided, 75% scale €5–€500 prop notes marked PROP COPY. Stacks from $39 AUD, shipped Australia-wide.',
    intro: 'Euro prop notes from €5 to €500 with European architecture designs, for productions set anywhere in the eurozone. One-sided, 75% scale and clearly marked PROP COPY.'
  },
  'British Pounds': {
    title: 'UK Prop Money – British Pound Prop Notes (£5–£50)',
    description: 'UK prop money for British-set film, TV and theatre: £5, £10, £20 and £50 British pound prop notes with a Westminster design. One-sided, 75% scale, marked PROP COPY. From $39 AUD.',
    intro: 'British pound prop notes with an original Westminster and Big Ben design, for London scenes and UK-set productions. One-sided, 75% scale and clearly marked PROP COPY.'
  },
  'Canadian Dollars': {
    title: 'Canadian Prop Money – CAD Prop Notes ($5–$100)',
    description: 'Canadian dollar prop money for film and TV. One-sided, 75% scale $5–$100 CAD prop notes with a mountain-lake design, marked PROP COPY. Stacks from $39 AUD, shipped Australia-wide.',
    intro: 'Canadian dollar prop notes with an original mountain lake and maple leaf design, for productions set in Canada. One-sided, 75% scale and clearly marked PROP COPY.'
  }
};

// ---------------------------------------------------------------- types
export interface Crumb { name: string; path: string }
export interface PageMeta {
  path: string;
  title: string;          // full <title>
  description: string;
  image: string;          // absolute URL
  type: 'website' | 'product' | 'article';
  jsonLd: object[];
  noindex?: boolean;
  // Static, crawlable body content (rendered into the prerendered HTML only)
  body?: { h1: string; html: string };
}

// ---------------------------------------------------------------- helpers
export const abs = (path: string) => (path.startsWith('http') ? path : `${SITE_URL}${path}`);
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const withBrand = (t: string) => (t.includes(SITE_NAME) ? t : `${t} | ${SITE_NAME}`);
export const productImage = (p: Product) => p.image ?? `/products/${p.slug}.svg`;
const lowestPrice = (p: Product) => Math.min(...p.variants.map((v) => v.price));
const isoDate = (d: string) => {
  const t = Date.parse(d);
  return Number.isNaN(t) ? undefined : new Date(t).toISOString().slice(0, 10);
};

const ORG_ID = `${SITE_URL}/#organization`;
const organization = {
  '@type': 'Organization',
  '@id': ORG_ID,
  name: SITE_NAME,
  url: SITE_URL,
  logo: abs('/favicon.svg'),
  description: 'Australian supplier of one-sided, 75% scale prop money for film, TV, theatre, photography and training, clearly marked PROP COPY.',
  areaServed: { '@type': 'Country', name: 'Australia' },
  ...(VERIFIED_RATING
    ? {
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: VERIFIED_RATING.ratingValue,
          reviewCount: VERIFIED_RATING.reviewCount,
          bestRating: 5,
          worstRating: 1
        },
        sameAs: [VERIFIED_RATING.sourceUrl]
      }
    : {})
};
const website = {
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  name: SITE_NAME,
  url: SITE_URL,
  publisher: { '@id': ORG_ID },
  potentialAction: {
    '@type': 'SearchAction',
    target: { '@type': 'EntryPoint', urlTemplate: `${SITE_URL}/shop?q={search_term_string}` },
    'query-input': 'required name=search_term_string'
  }
};
const breadcrumbs = (crumbs: Crumb[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: abs(c.path) }))
});
const itemList = (products: Product[]) => ({
  '@type': 'ItemList',
  itemListElement: products.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`/product/${p.slug}`), name: p.name }))
});
const graph = (...nodes: object[]) => [{ '@context': 'https://schema.org', '@graph': [organization, website, ...nodes] }];

const productLinks = (products: Product[]) =>
  `<ul>${products
    .map((p) => `<li><a href="/product/${p.slug}">${esc(p.name)}</a> – from $${lowestPrice(p)} AUD</li>`)
    .join('')}</ul>`;

// ---------------------------------------------------------------- page builders
const productMeta = (p: Product): PageMeta => {
  const path = `/product/${p.slug}`;
  const crumbs: Crumb[] = [
    { name: 'Home', path: '/' },
    { name: 'Shop', path: '/shop' },
    { name: p.category, path: categoryPath(p.category) },
    { name: p.name, path }
  ];
  const offer = {
    '@type': 'Offer',
    url: abs(path),
    priceCurrency: 'AUD',
    price: lowestPrice(p).toFixed(2),
    availability: p.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    itemCondition: 'https://schema.org/NewCondition',
    seller: { '@id': ORG_ID },
    shippingDetails: {
      '@type': 'OfferShippingDetails',
      shippingRate: { '@type': 'MonetaryAmount', value: SHIPPING_FLAT_AUD.toFixed(2), currency: 'AUD' },
      shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'AU' },
      deliveryTime: {
        '@type': 'ShippingDeliveryTime',
        handlingTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 1, unitCode: 'DAY' },
        transitTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 4, unitCode: 'DAY' }
      }
    },
    hasMerchantReturnPolicy: {
      '@type': 'MerchantReturnPolicy',
      applicableCountry: 'AU',
      returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted'
    }
  };
  const related = PRODUCTS.filter((x) => x.category === p.category && x.id !== p.id);
  return {
    path,
    title: withBrand(p.name.replace(/\s*\([^)]*Staged\)/, '').replace(/\s*-\s*/, ' – ')),
    description: `${p.shortDescription} One-sided, 75% scale, marked PROP COPY. From $${lowestPrice(p)} AUD, free shipping over $${FREE_SHIPPING_THRESHOLD_AUD}.`.slice(0, 300),
    image: abs(productImage(p)),
    type: 'product',
    jsonLd: graph(
      {
        '@type': 'Product',
        '@id': `${abs(path)}#product`,
        name: p.name,
        description: p.description,
        image: [abs(productImage(p))],
        sku: p.id,
        category: `Prop Money > ${p.category}`,
        brand: { '@type': 'Brand', name: SITE_NAME },
        offers: offer
      },
      breadcrumbs(crumbs)
    ),
    body: {
      h1: p.name,
      html: `<p>${esc(p.description)}</p>
<h2>Features</h2><ul>${p.features.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
<h2>Pack sizes</h2><ul>${p.variants.map((v) => `<li>${esc(v.name)} – $${v.price} AUD</li>`).join('')}</ul>
<h2>Specifications</h2><ul>${Object.entries(p.specs).map(([k, v]) => `<li>${esc(k)}: ${esc(String(v))}</li>`).join('')}</ul>
<p><a href="${categoryPath(p.category)}">More ${esc(p.category)} prop money</a></p>
${related.length ? `<h2>Related prop notes</h2>${productLinks(related)}` : ''}`
    }
  };
};

const categoryMeta = (category: CurrencyCategory): PageMeta => {
  const path = categoryPath(category);
  const copy = CATEGORY_COPY[category];
  const products = PRODUCTS.filter((p) => p.category === category);
  return {
    path,
    title: withBrand(copy.title),
    description: copy.description,
    image: abs(productImage(products[0])),
    type: 'website',
    jsonLd: graph(
      { '@type': 'CollectionPage', '@id': `${abs(path)}#page`, name: copy.title, url: abs(path), description: copy.description, mainEntity: itemList(products) },
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Shop', path: '/shop' }, { name: category, path }])
    ),
    body: { h1: copy.title, html: `<p>${esc(copy.intro)}</p>${productLinks(products)}` }
  };
};

// Meta titles tuned to the keyword map (docs/keyword-map.md); the on-page post is unchanged.
const BLOG_SEO_TITLES: Record<string, string> = {
  'legal-guide-prop-money-australia-rba-compliance': 'Is Prop Money Legal in Australia? RBA Rules & the Crimes (Currency) Act'
};

const blogPostMeta = (post: BlogPost): PageMeta => {
  const path = `/blog/${post.slug}`;
  const date = isoDate(post.date);
  return {
    path,
    title: withBrand(BLOG_SEO_TITLES[post.slug] ?? post.title),
    description: post.excerpt.slice(0, 300),
    image: abs(DEFAULT_IMAGE),
    type: 'article',
    jsonLd: graph(
      {
        '@type': 'BlogPosting',
        '@id': `${abs(path)}#article`,
        headline: post.title,
        description: post.excerpt,
        image: abs(DEFAULT_IMAGE),
        ...(date ? { datePublished: date, dateModified: date } : {}),
        author: { '@id': ORG_ID },
        publisher: { '@id': ORG_ID },
        mainEntityOfPage: abs(path),
        articleSection: post.category
      },
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog' }, { name: post.title, path }])
    ),
    body: { h1: post.title, html: post.content.map((para) => `<p>${esc(para)}</p>`).join('\n') }
  };
};

const STATIC_PAGES: Record<string, { title: string; description: string; h1: string }> = {
  '/': {
    title: 'Prop Money Australia – Realistic Prop Money for Film & TV',
    description: 'Prop money Australia-wide for film, TV, theatre and music videos. Realistic-on-camera AUD, USD, EUR, GBP and CAD prop notes: one-sided, 75% scale, marked PROP COPY. Stacks from $39.',
    h1: 'Prop Money Australia: Realistic Prop Notes for Film, TV & Theatre'
  },
  '/shop': {
    title: 'Prop Money for Sale – Buy Movie Money Online (AUD, USD, EUR, GBP)',
    description: 'Prop money for sale in Australia: buy movie money stacks in Australian, US, Euro, British and Canadian notes. One-sided, 75% scale, marked PROP COPY. From $39, tracked shipping.',
    h1: 'Prop Money for Sale'
  },
  '/blog': {
    title: 'Prop Money Guides – Legal Rules, Staging & Lighting Tips',
    description: 'Guides for filmmakers and prop masters: Australian prop money law, RBA reproduction rules, staging cash scenes and lighting prop notes on camera.',
    h1: 'Prop Money Guides & Production Tips'
  },
  '/about': {
    title: 'About Us – Australian Film & TV Prop Money Supplier',
    description: 'About Australia Prop Money: an Australian supplier of one-sided, 75% scale prop money for film, TV, theatre, photography and training.',
    h1: 'About Australia Prop Money'
  },
  '/contact': {
    title: 'Contact Us – Prop Money Orders & Bulk Production Quotes',
    description: 'Contact Australia Prop Money for order help, bulk production quotes and invoice payment for film and TV productions.',
    h1: 'Contact Australia Prop Money'
  },
  '/faq': {
    title: 'Prop Money FAQ – Legality, Shipping, Payment & Sizes',
    description: 'Prop money FAQ: is prop money illegal in Australia, how it is marked, where to buy prop money, shipping times, payment methods and pack sizes.',
    h1: 'Prop Money FAQ'
  },
  '/compliance': {
    title: 'RBA-Compliant Prop Money – How Our Notes Meet Australian Law',
    description: 'RBA-compliant prop money: how our notes follow the Crimes (Currency) Act 1981 and Reserve Bank of Australia reproduction guidelines. One-sided, 75% scale, clearly marked PROP COPY.',
    h1: 'RBA-Compliant Prop Money'
  },
  '/shipping': { title: 'Shipping Policy', description: 'Tracked Australia-wide shipping for prop money orders: $12.95 flat, free over $150, dispatch the same business day before 2pm AEST.', h1: 'Shipping Policy' },
  '/refund': { title: 'Refund & Return Policy', description: 'Refund and return policy for prop money orders, including damaged items and cancellations before dispatch.', h1: 'Refund & Return Policy' },
  '/privacy': { title: 'Privacy Policy', description: 'How Australia Prop Money collects, uses and protects your personal information.', h1: 'Privacy Policy' },
  '/terms': { title: 'Terms & Conditions', description: 'Terms and conditions for buying prop money from Australia Prop Money.', h1: 'Terms & Conditions' }
};

const staticMeta = (path: string): PageMeta => {
  const page = STATIC_PAGES[path];
  const nodes: object[] = [];
  let html = `<p>${esc(page.description)}</p>`;
  if (path === '/') {
    html += `<h2>Shop by currency</h2><ul>${(Object.keys(CATEGORY_SLUGS) as CurrencyCategory[])
      .map((c) => `<li><a href="${categoryPath(c)}">${esc(CATEGORY_COPY[c].title)}</a></li>`)
      .join('')}</ul>`;
  }
  if (path === '/shop') {
    nodes.push({ '@type': 'CollectionPage', name: page.title, url: abs(path), mainEntity: itemList(PRODUCTS) });
    html += productLinks(PRODUCTS);
  }
  if (path === '/blog') {
    nodes.push({
      '@type': 'Blog',
      name: page.h1,
      url: abs(path),
      blogPost: BLOG_POSTS.map((b) => ({ '@type': 'BlogPosting', headline: b.title, url: abs(`/blog/${b.slug}`) }))
    });
    html += `<ul>${BLOG_POSTS.map((b) => `<li><a href="/blog/${b.slug}">${esc(b.title)}</a></li>`).join('')}</ul>`;
  }
  if (path === '/faq') {
    nodes.push({
      '@type': 'FAQPage',
      mainEntity: FAQS.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }))
    });
    html = FAQS.map((f) => `<h2>${esc(f.q)}</h2><p>${esc(f.a)}</p>`).join('\n');
  }
  if (path !== '/') nodes.push(breadcrumbs([{ name: 'Home', path: '/' }, { name: page.h1, path }]));
  return {
    path,
    title: withBrand(page.title),
    description: page.description,
    image: abs(DEFAULT_IMAGE),
    type: 'website',
    jsonLd: graph(...nodes),
    body: { h1: page.h1, html }
  };
};

// ---------------------------------------------------------------- public API
/** Every indexable route with its metadata (used for prerendering and the sitemap). */
export const allPages = (): PageMeta[] => [
  ...Object.keys(STATIC_PAGES).map(staticMeta),
  ...(Object.keys(CATEGORY_SLUGS) as CurrencyCategory[]).map(categoryMeta),
  ...PRODUCTS.map(productMeta),
  ...BLOG_POSTS.map(blogPostMeta)
];

/** Metadata for the current URL in the browser. */
export const metaForPath = (pathname: string, search = ''): PageMeta => {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (path === '/shop') {
    const legacy = new URLSearchParams(search).get('category');
    if (legacy && legacy in CATEGORY_SLUGS) return categoryMeta(legacy as CurrencyCategory);
  }
  const found = allPages().find((p) => p.path === path);
  if (found) return found;
  if (path === '/checkout') {
    return { ...staticMeta('/'), path, title: withBrand('Checkout'), description: 'Secure checkout.', noindex: true, body: undefined };
  }
  return { ...staticMeta('/'), path, title: withBrand('Page Not Found'), description: 'The requested page does not exist.', noindex: true, body: undefined };
};
