// Single source of truth for page titles, descriptions, canonical URLs and structured data.
// Used by the running app (SeoManager) and by the build-time prerender (scripts/prerender.ts).
import { PRODUCTS } from '../data/products';
import { BLOG_POSTS, CATEGORY_GUIDES } from '../data/blog';
import { FAQS, HOME_FAQS } from '../data/faqs';
import { STATIC_KEYWORDS, CATEGORY_KEYWORDS, BLOG_KEYWORDS, SHOP_INTRO, productKeywords, PageKeywords } from '../data/keywords';
import { CurrencyCategory, Product, BlogPost } from '../types';
import { parseInline, wordCount, headingId, blogImage, blogOgImage, BLOG_IMAGE_WIDTH, BLOG_IMAGE_HEIGHT } from './blog';

// Change this one value when the custom domain goes live.
export const SITE_URL = 'https://australianprops.com';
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
  keywords?: Pick<PageKeywords, 'primary' | 'secondary' | 'bodyOnly'>;
  // Static, crawlable body content (rendered into the prerendered HTML only)
  body?: { h1: string; html: string };
}

// ---------------------------------------------------------------- helpers
export const abs = (path: string) => (path.startsWith('http') ? path : `${SITE_URL}${path}`);
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const kw = (k: PageKeywords) => ({ primary: k.primary, secondary: k.secondary, bodyOnly: k.bodyOnly });
const withBrand = (t: string) => (t.includes(SITE_NAME) ? t : `${t} | ${SITE_NAME}`);
export const productImage = (p: Product) => p.image ?? `/products/${p.slug}.svg`;
const lowestPrice = (p: Product) => Math.min(...p.variants.map((v) => v.price));
const isoDate = (d: string) => {
  const t = Date.parse(d);
  return Number.isNaN(t) ? undefined : new Date(t).toISOString().slice(0, 10);
};

const ORG_ID = `${SITE_URL}/#organization`;
const organization = {
  '@type': ['Organization', 'OnlineStore'],
  '@id': ORG_ID,
  name: SITE_NAME,
  url: SITE_URL,
  logo: abs('/brand/logo-160.png'),
  description: 'Australian supplier of one-sided, 75% scale prop money for film, TV, theatre, photography and training, clearly marked PROP COPY.',
  areaServed: { '@type': 'Country', name: 'Australia' },
  knowsAbout: ['prop money', 'film props', 'theatre props', 'cash-handling training', 'Crimes (Currency) Act 1981', 'banknote reproduction rules'],
  contactPoint: { '@type': 'ContactPoint', contactType: 'customer service', url: `${SITE_URL}/contact`, areaServed: 'AU', availableLanguage: 'en' },
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Prop money by currency',
    numberOfItems: PRODUCTS.length,
    itemListElement: (Object.keys(CATEGORY_SLUGS) as CurrencyCategory[]).map((c) => ({
      '@type': 'OfferCatalog',
      name: `${c} prop money`,
      url: `${SITE_URL}${categoryPath(c)}`,
      numberOfItems: PRODUCTS.filter((p) => p.category === c).length
    }))
  },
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

const guideLinks = (key: string) =>
  `<h2>Guides</h2><ul>${(CATEGORY_GUIDES[key] ?? []).map((sl) => BLOG_POSTS.find((b) => b.slug === sl)).filter((b): b is BlogPost => !!b).map((b) => `<li><a href="/blog/${b.slug}">${esc(b.title)}</a></li>`).join('')}</ul>`;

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
      shippingRate: { '@type': 'MonetaryAmount', value: '0.00', currency: 'AUD' },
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
  const defaultVariant = p.variants.find((v) => v.isDefault) ?? p.variants[0];
  const k = productKeywords(p, defaultVariant.noteCount, lowestPrice(p));
  return {
    path,
    title: k.title,
    description: k.description,
    keywords: kw(k),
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
      h1: k.h1,
      html: `<p>${esc(p.description)}</p>
<h2>Features</h2><ul>${p.features.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
<h2>Pack sizes</h2><ul>${p.variants.map((v) => `<li>${esc(v.name)} – $${v.price} AUD</li>`).join('')}</ul>
<h2>Specifications</h2><ul>${Object.entries(p.specs).map(([k, v]) => `<li>${esc(k)}: ${esc(String(v))}</li>`).join('')}</ul>
<p><a href="${categoryPath(p.category)}">More ${esc(CATEGORY_KEYWORDS[p.category].primary)}</a></p>
${related.length ? `<h2>Related prop notes</h2>${productLinks(related)}` : ''}`
    }
  };
};

const categoryMeta = (category: CurrencyCategory): PageMeta => {
  const path = categoryPath(category);
  const copy = CATEGORY_KEYWORDS[category];
  const products = PRODUCTS.filter((p) => p.category === category);
  return {
    path,
    title: copy.title,
    description: copy.description,
    keywords: kw(copy),
    image: abs(productImage(products[0])),
    type: 'website',
    jsonLd: graph(
      { '@type': 'CollectionPage', '@id': `${abs(path)}#page`, name: copy.h1, url: abs(path), description: copy.description, mainEntity: itemList(products) },
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Shop', path: '/shop' }, { name: category, path }])
    ),
    body: { h1: copy.h1, html: `<p>${esc(copy.intro)}</p>${productLinks(products)}${guideLinks(category)}` }
  };
};

const inlineHtml = (text: string) =>
  parseInline(text).map((p) => (p.href ? `<a href="${esc(p.href)}">${esc(p.text)}</a>` : esc(p.text))).join('');

/** Crawlable HTML for a post body: headings, paragraphs, lists, sized images, product links and FAQ. */
const blogBodyHtml = (post: BlogPost) =>
  [
    `<p><img src="${blogImage(post.image)}" alt="${esc(post.imageAlt)}" width="${BLOG_IMAGE_WIDTH}" height="${BLOG_IMAGE_HEIGHT}" fetchpriority="high"></p>`,
    ...post.blocks.map((b) => {
      switch (b.type) {
        case 'p': return `<p>${inlineHtml(b.text)}</p>`;
        case 'h2': return `<h2 id="${headingId(b.text)}">${esc(b.text)}</h2>`;
        case 'h3': return `<h3>${esc(b.text)}</h3>`;
        case 'ul': return `<ul>${b.items.map((i) => `<li>${inlineHtml(i)}</li>`).join('')}</ul>`;
        case 'img': return `<figure><img src="${blogImage(b.src)}" alt="${esc(b.alt)}" width="${BLOG_IMAGE_WIDTH}" height="${BLOG_IMAGE_HEIGHT}" loading="lazy">${b.caption ? `<figcaption>${esc(b.caption)}</figcaption>` : ''}</figure>`;
        case 'products': return `<h3>${esc(b.heading)}</h3>${productLinks(b.slugs.map((sl) => PRODUCTS.find((p) => p.slug === sl)).filter((p): p is Product => !!p))}`;
        case 'quote': return `<h2>${esc(b.heading)}</h2><p>${esc(b.text)} <a href="/contact">Request a free quote</a>.</p>`;
        case 'callout': return `<p><em>${esc(b.text)}</em></p>`;
      }
    }),
    `<h2 id="faq">Frequently asked questions</h2>`,
    ...post.faqs.map((q) => `<h3>${esc(q.q)}</h3><p>${esc(q.a)}</p>`)
  ].join('\n');

const blogPostMeta = (post: BlogPost): PageMeta => {
  const path = `/blog/${post.slug}`;
  const published = isoDate(post.date);
  const modified = isoDate(post.updated) ?? published;
  const k = BLOG_KEYWORDS[post.slug] ?? { primary: post.title.toLowerCase(), secondary: [], title: post.title, description: post.excerpt.slice(0, 158), h1: post.title };
  const linkedProducts = post.blocks.flatMap((b) => (b.type === 'products' ? b.slugs : []));
  return {
    path,
    title: k.title,
    description: k.description,
    keywords: kw(k),
    image: abs(blogOgImage(post.image)),
    type: 'article',
    jsonLd: graph(
      {
        '@type': 'BlogPosting',
        '@id': `${abs(path)}#article`,
        headline: k.h1,
        description: k.description,
        image: [abs(blogImage(post.image)), abs(blogOgImage(post.image))],
        ...(published ? { datePublished: published, dateModified: modified } : {}),
        author: { '@id': ORG_ID },
        publisher: { '@id': ORG_ID },
        mainEntityOfPage: abs(path),
        articleSection: post.category,
        keywords: [k.primary, ...k.secondary].join(', '),
        about: { '@type': 'Thing', name: k.primary },
        mentions: [
          ...k.secondary.map((name) => ({ '@type': 'Thing', name })),
          ...linkedProducts.map((sl) => ({ '@type': 'Product', '@id': `${abs(`/product/${sl}`)}#product` }))
        ],
        wordCount: wordCount(post)
      },
      {
        '@type': 'FAQPage',
        '@id': `${abs(path)}#faq`,
        mainEntity: post.faqs.map((q) => ({ '@type': 'Question', name: q.q, acceptedAnswer: { '@type': 'Answer', text: q.a } }))
      },
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog' }, { name: k.h1, path }])
    ),
    body: { h1: k.h1, html: blogBodyHtml(post) }
  };
};

const STATIC_PAGES = STATIC_KEYWORDS;

const staticMeta = (path: string): PageMeta => {
  const page = STATIC_PAGES[path];
  const nodes: object[] = [];
  let html = `<p>${esc(page.description)}</p>`;
  if (path === '/') {
    html += `<p>Australia Prop Money supplies realistic prop money for film, TV, theatre and music videos: prop notes that read as real cash on camera while staying one-sided, 75% scale and clearly marked PROP COPY.</p>`;
    html += `<h2>Shop prop money by currency</h2><ul>${(Object.keys(CATEGORY_SLUGS) as CurrencyCategory[])
      .map((c) => `<li><a href="${categoryPath(c)}">${esc(CATEGORY_KEYWORDS[c].h1)}</a></li>`)
      .join('')}</ul>`;
    nodes.push({
      '@type': 'FAQPage',
      '@id': `${SITE_URL}/#faq`,
      mainEntity: HOME_FAQS.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }))
    });
  }
  if (path === '/shop') {
    html += `<p>${esc(SHOP_INTRO)}</p>`;
    nodes.push({ '@type': 'CollectionPage', name: page.h1, url: abs(path), mainEntity: itemList(PRODUCTS) });
    html += productLinks(PRODUCTS) + guideLinks('All Currencies');
  }
  if (path === '/blog') {
    nodes.push({
      '@type': 'Blog',
      name: page.h1,
      url: abs(path),
      blogPost: BLOG_POSTS.map((b) => ({ '@type': 'BlogPosting', headline: b.title, url: abs(`/blog/${b.slug}`), image: abs(blogImage(b.image)), datePublished: isoDate(b.date), dateModified: isoDate(b.updated) }))
    });
    html += `<ul>${BLOG_POSTS.map((b) => `<li><a href="/blog/${b.slug}">${esc(b.title)}</a> – ${esc(b.excerpt)}</li>`).join('')}</ul>`;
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
    title: page.title,
    description: page.description,
    keywords: kw(page),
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
  if (path === '/admin' || path.startsWith('/admin/')) {
    return { ...staticMeta('/'), path, title: withBrand('Dashboard'), description: 'Order and enquiry dashboard.', noindex: true, body: undefined };
  }
  if (path.startsWith('/order/')) {
    return { ...staticMeta('/'), path, title: withBrand('Payment details'), description: 'Payment details for your order.', noindex: true, body: undefined };
  }
  if (path === '/checkout') {
    return { ...staticMeta('/'), path, title: withBrand('Checkout'), description: 'Secure checkout.', noindex: true, body: undefined };
  }
  return { ...staticMeta('/'), path, title: withBrand('Page Not Found'), description: 'The requested page does not exist.', noindex: true, body: undefined };
};
