// Build-time prerender: writes a static HTML file per route with its own <title>, meta description,
// canonical, Open Graph/Twitter tags, JSON-LD and crawlable body content, plus robots.txt,
// sitemap.xml and llms.txt. The React app takes over in the browser as usual.
// Run after `vite build` (see package.json "build").
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { allPages, metaForPath, abs, SITE_URL, SITE_NAME, PageMeta, productImage, categoryPath, CATEGORY_SLUGS } from '../src/lib/seo.ts';
import { PRODUCTS } from '../src/data/products.ts';
import { BLOG_POSTS } from '../src/data/blog.ts';
import { blogImage, blogSrcSet, BLOG_IMAGE_SIZES } from '../src/lib/blog.ts';

// Server bundle built by `vite build --ssr src/entry-server.tsx --outDir dist-ssr` (see package.json).
const { render: renderApp } = (await import(pathToFileURL(path.resolve(import.meta.dirname, '..', 'dist-ssr', 'entry-server.js')).href)) as { render: (url: string) => string };

const DIST = path.resolve(import.meta.dirname, '..', 'dist');
// Preload the two latin font files (hashed by Vite) used above the fold.
const fontPreloads = fs.readdirSync(path.join(DIST, 'assets'))
  .filter((f) => /^(plus-jakarta-sans|space-grotesk)-latin-wght-normal.*\.woff2$/.test(f))
  .map((f) => `<link rel="preload" href="/assets/${f}" as="font" type="font/woff2" crossorigin />`)
  .join('\n    ');
const shell = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8').replace('</head>', `    ${fontPreloads}\n  </head>`);
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Plain SPA shell used as the fallback for routes that are not prerendered (e.g. /checkout).
fs.writeFileSync(path.join(DIST, 'app.html'), shell.replace('content="index, follow"', 'content="noindex, follow"'));

const BUILD_TIME = new Date().toISOString();

// The page's LCP image, preloaded so the browser fetches it before the CSS and JS. srcset/sizes match
// the <picture> in BlogImage / ProductImage, so the preload is the same file the page then uses.
const lcpImage = (p: string) => {
  const post = BLOG_POSTS.find((b) => `/blog/${b.slug}` === p);
  if (post) return { srcset: blogSrcSet(post.image, 'avif'), sizes: BLOG_IMAGE_SIZES };
  const prod = PRODUCTS.find((x) => `/product/${x.slug}` === p);
  const base = prod?.image?.replace(/\.webp$/, '');
  if (base) return { srcset: `${base}-600.avif 600w, ${base}.avif 1200w`, sizes: '(min-width: 1024px) 560px, 100vw' };
  return null;
};

const headFor = (m: PageMeta) => {
  const url = abs(m.path);
  const post = BLOG_POSTS.find((b) => `/blog/${b.slug}` === m.path);
  const iso = (d: string) => new Date(Date.parse(d)).toISOString();
  const lcp = lcpImage(m.path);
  const ogType = m.type === 'article' ? 'article' : m.type === 'product' ? 'product' : 'website';
  return [
    `<title>${esc(m.title)}</title>`,
    `<meta name="description" content="${esc(m.description)}" />`,
    `<meta name="robots" content="${m.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:site_name" content="${esc(SITE_NAME)}" />`,
    `<meta property="og:locale" content="en_AU" />`,
    `<meta property="og:type" content="${ogType}" />`,
    `<meta property="og:title" content="${esc(m.title)}" />`,
    `<meta property="og:description" content="${esc(m.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${m.image}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(m.title)}" />`,
    `<meta name="twitter:description" content="${esc(m.description)}" />`,
    `<meta name="twitter:image" content="${m.image}" />`,
    `<meta property="og:updated_time" content="${post ? iso(post.updated) : BUILD_TIME}" />`,
    ...(post ? [`<meta property="article:published_time" content="${iso(post.date)}" />`, `<meta property="article:modified_time" content="${iso(post.updated)}" />`] : []),
    ...(lcp ? [`<link rel="preload" as="image" type="image/avif" imagesrcset="${lcp.srcset}" imagesizes="${lcp.sizes}" fetchpriority="high" />`] : []),
    ...m.jsonLd.map((d) => `<script type="application/ld+json" data-seo="jsonld">${JSON.stringify(d).replace(/</g, '\\u003c')}</script>`)
  ].join('\n    ');
};

const render = (m: PageMeta) => {
  let html = shell
    // drop head tags we replace per page
    .replace(/<title>[\s\S]*?<\/title>\s*/i, '')
    .replace(/<meta\s+name="(description|robots|keywords)"[^>]*>\s*/gi, '')
    .replace(/<meta\s+(property|name)="(og|twitter):[^"]*"[^>]*>\s*/gi, '')
    .replace(/<link\s+rel="canonical"[^>]*>\s*/gi, '')
    .replace('</head>', `    ${headFor(m)}\n  </head>`);
  // The real app, server-rendered for this route; the browser hydrates it (src/main.tsx).
  // A function replacement, so "$" sequences in the page (prices) are not read as patterns.
  html = html.replace('<div id="root"></div>', () => `<div id="root">${renderApp(m.path)}</div>`);
  return html;
};

const pages = allPages();
// Unknown URLs: Vercel serves 404.html with a real 404 status (vercel.json only rewrites app routes).
fs.writeFileSync(path.join(DIST, '404.html'), render({ ...metaForPath('/404'), path: '/404' }));
for (const m of pages) {
  const file = m.path === '/' ? 'index.html' : `${m.path.slice(1)}.html`;
  const out = path.join(DIST, file);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, render(m));
}

// ---------------------------------------------------------------- robots.txt
// Mirrors the competitor's approach: everything crawlable, AI assistants explicitly welcome.
const robots = `User-agent: *
Allow: /
Disallow: /checkout
Disallow: /api/
Disallow: /admin
Disallow: /order/

User-agent: GPTBot
User-agent: ChatGPT-User
User-agent: OAI-SearchBot
User-agent: ClaudeBot
User-agent: Claude-SearchBot
User-agent: PerplexityBot
User-agent: Google-Extended
User-agent: Applebot-Extended
Allow: /
Disallow: /checkout
Disallow: /api/
Disallow: /admin
Disallow: /order/

# Content signals (IETF draft; kept as a comment because Lighthouse rejects unknown directives):
# search=yes, ai-input=yes, ai-train=no

Sitemap: ${SITE_URL}/sitemap.xml

# Agent-readable resources
# llms.txt: ${SITE_URL}/llms.txt
# API Catalog: ${SITE_URL}/.well-known/api-catalog
# Agent Skills: ${SITE_URL}/.well-known/agent-skills/index.json
# MCP Server Card: ${SITE_URL}/.well-known/mcp/server-card.json
`;
fs.writeFileSync(path.join(DIST, 'robots.txt'), robots);

// ---------------------------------------------------------------- sitemap.xml (with image entries)
const today = new Date().toISOString().slice(0, 10);
const imageTag = (src: string, title: string) =>
  `\n    <image:image><image:loc>${abs(src)}</image:loc><image:title>${esc(title)}</image:title></image:image>`;
const imageFor = (p: string) => {
  const prod = PRODUCTS.find((x) => `/product/${x.slug}` === p);
  if (prod) return imageTag(productImage(prod), prod.name);
  const post = BLOG_POSTS.find((b) => `/blog/${b.slug}` === p);
  if (!post) return '';
  const inline = post.blocks.flatMap((b) => (b.type === 'img' ? [imageTag(blogImage(b.src), b.alt)] : []));
  return imageTag(blogImage(post.image), post.imageAlt) + inline.join('');
};
// Blog posts use their own last-rewritten date; everything else is rebuilt from data on each deploy.
const lastmod = (p: string) => {
  const post = BLOG_POSTS.find((b) => `/blog/${b.slug}` === p);
  return post ? new Date(Date.parse(post.updated)).toISOString().slice(0, 10) : today;
};
const priority = (p: string) => (p === '/' ? '1.0' : p === '/shop' || p.startsWith('/shop/') ? '0.9' : p.startsWith('/product/') ? '0.8' : p.startsWith('/blog') ? '0.6' : '0.4');
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${pages
  .filter((m) => !m.noindex)
  .map((m) => `  <url>\n    <loc>${abs(m.path)}</loc>\n    <lastmod>${lastmod(m.path)}</lastmod>\n    <priority>${priority(m.path)}</priority>${imageFor(m.path)}\n  </url>`)
  .join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(DIST, 'sitemap.xml'), sitemap);

// ---------------------------------------------------------------- llms.txt
const llms = `# ${SITE_NAME}

> Australian online store selling prop money for film, TV, theatre, music videos, photography and training. Every note is printed on one side only at 75% of genuine size with a large red "PROP COPY" marking, following Reserve Bank of Australia reproduction guidelines and the Crimes (Currency) Act 1981. Prop money is not legal tender.

- Prices are per stack of notes, not a share of face value: 100-note stacks from $39 AUD.
- Minimum order: $250 AUD before shipping. Every order ships free with tracking, Australia-wide.
- Payment: bank transfer (EFT), PayID, Osko, or cryptocurrency (BTC, USDT on Tron TRC-20, ETH) with 5% off. Crypto wallet details, exact amount and a QR code are shown on screen and emailed as soon as the order is placed; bank transfer, PayID and Osko details are emailed after the order is reviewed.

## Shop by currency
${Object.keys(CATEGORY_SLUGS).map((c) => `- [${c} prop money](${abs(categoryPath(c))})`).join('\n')}

## Products
${PRODUCTS.map((p) => `- [${p.name}](${abs(`/product/${p.slug}`)}): from $${Math.min(...p.variants.map((v) => v.price))} AUD`).join('\n')}

## Guides
${BLOG_POSTS.map((b) => `- [${b.title}](${abs(`/blog/${b.slug}`)}): ${b.excerpt}`).join('\n')}

## Policies
- [Legal compliance](${abs('/compliance')})
- [FAQ](${abs('/faq')})
- [Shipping policy](${abs('/shipping')})
- [Refund policy](${abs('/refund')})
- [Contact and free quotes](${abs('/contact')})

## Optional
- [Agent auth notes](${abs('/auth.md')}): no authentication; all resources are public
- [API catalog](${abs('/.well-known/api-catalog')})
- [Agent skills index](${abs('/.well-known/agent-skills/index.json')})
- [MCP server card](${abs('/.well-known/mcp/server-card.json')}): resources only, no live tools
`;
fs.writeFileSync(path.join(DIST, 'llms.txt'), llms);

// ---------------------------------------------------------------- agent discovery files (WebForge A-N)
// Static site: these describe public HTML resources only. No live MCP tools or JSON APIs are
// advertised, because none exist (ordering is a human checkout or a quote request).
const ORDERS_EMAIL = 'orders@australianprops.com';
const SUMMARY = 'Australian store selling one-sided, 75% scale prop money marked PROP COPY, for film, TV, theatre, photography and training.';
const writeJson = (rel: string, data: object) => {
  const out = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(data, null, 2) + '\n');
};
const NO_HASH = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';
const skill = (name: string, type: string, description: string, p: string) => ({ name, type, description, url: abs(p), sha256: NO_HASH });

fs.writeFileSync(path.join(DIST, 'auth.md'), `# Auth.md

${SITE_NAME} (${SITE_URL}) is a public online store. Agents need no registration, keys or tokens.

## Agent registration

No authentication is required. Every page listed below can be read anonymously.

| Resource | URL |
|---|---|
| Shop | ${abs('/shop')} |
| Blog | ${abs('/blog')} |
| FAQ | ${abs('/faq')} |
| Legal compliance | ${abs('/compliance')} |
| Contact and quotes | ${abs('/contact')} |
| llms.txt | ${abs('/llms.txt')} |

\`\`\`json
${JSON.stringify({ agent_auth: { register_uri: null, identity_types_supported: ['none'], credential_types_supported: ['none'], notes: 'No authentication required. All resources are public.' } }, null, 2)}
\`\`\`

## Ordering

Orders are placed by a person on the order form at ${abs('/checkout')} (bank transfer, PayID, Osko or crypto), or a free quote through ${abs('/contact')}. Agents may browse and prepare a basket but never complete payment.

## Use restriction

Prop money is not legal tender and is sold for film, TV, theatre, photography and training only.
`);

writeJson('.well-known/api-catalog', {
  linkset: [
    { anchor: abs('/'), 'https://www.iana.org/assignments/link-relations/service-doc': [{ href: abs('/faq') }], title: `${SITE_NAME} — prop money for film, TV and theatre` },
    { anchor: abs('/shop'), type: 'text/html', title: `${SITE_NAME} product catalogue` },
    { anchor: abs('/contact'), type: 'text/html', title: `${SITE_NAME} bulk and custom quotes` },
    { anchor: abs('/llms.txt'), type: 'text/plain', title: `${SITE_NAME} summary for language models` }
  ]
});

writeJson('.well-known/agent-skills/index.json', {
  $schema: 'https://agentskills.io/schema/v0.2.0/index.json',
  name: SITE_NAME,
  url: SITE_URL,
  description: SUMMARY,
  skills: [
    skill('browse-products', 'navigation', 'Browse prop money by currency: AUD, USD, EUR, GBP and CAD', '/shop'),
    skill('request-quote', 'commerce', 'Request a free quote for bulk, custom or production orders', '/contact'),
    skill('checkout', 'commerce', 'Order form: bank transfer, PayID, Osko or crypto (5% off); completed by a person', '/checkout'),
    skill('guides', 'content', 'Guides on prop money law in Australia, staging cash on camera, budgeting and training', '/blog'),
    skill('faq', 'support', 'Answers on legality, pricing, shipping and payment', '/faq')
  ]
});

const commerce = { ordering: 'human checkout or quote request', payment: ['bank-transfer-eft', 'payid', 'osko', 'crypto-BTC', 'crypto-USDT-TRC20', 'crypto-ETH'], currency: 'AUD', minimumOrder: '$250 AUD before shipping', freeShipping: 'every order', ships: 'Australia' };
const legal = { ageRestriction: 'none', productType: 'prop money (not legal tender)', compliance: 'One-sided, 75% scale, marked PROP COPY - NOT LEGAL TENDER; Crimes (Currency) Act 1981' };

writeJson('.well-known/mcp/server-card.json', {
  $schema: 'https://modelcontextprotocol.io/schemas/server-card/v1.json',
  serverInfo: { name: SITE_NAME, version: '1.0.0', description: SUMMARY, homepage: SITE_URL, contact: { email: ORDERS_EMAIL } },
  transport: { type: 'none', note: 'Static site: no MCP endpoint. Resources below are public HTML pages; ordering is human only.' },
  capabilities: {
    resources: [
      { name: 'product-catalog', description: 'Full prop money catalogue', uri: abs('/shop') },
      { name: 'quotes', description: 'Bulk and custom quote requests', uri: abs('/contact') },
      { name: 'blog', description: 'Guides for productions and trainers', uri: abs('/blog') }
    ],
    commerce
  },
  legal
});

writeJson('.well-known/oauth-protected-resource', {
  resource: SITE_URL,
  resource_name: `${SITE_NAME} public catalogue`,
  authorization_servers: [],
  scopes_supported: [],
  bearer_methods_supported: [],
  resource_documentation: abs('/auth.md'),
  resource_policy_uri: abs('/terms'),
  tls_client_certificate_bound_access_tokens: false,
  note: 'All resources are publicly accessible. No OAuth tokens are required.'
});

writeJson('.well-known/oauth-authorization-server', {
  issuer: SITE_URL,
  authorization_endpoint: null,
  token_endpoint: null,
  jwks_uri: null,
  grant_types_supported: [],
  response_types_supported: [],
  scopes_supported: [],
  note: `${SITE_NAME} has no protected APIs. All resources are publicly accessible.`,
  public_resources: ['/shop', '/blog', '/faq', '/contact', '/llms.txt', '/.well-known/api-catalog', '/.well-known/agent-skills/index.json', '/.well-known/mcp/server-card.json'].map(abs),
  agent_auth: { register_uri: null, identity_types_supported: ['none'], credential_types_supported: ['none'], notes: 'No registration required. All content is publicly accessible to agents.' }
});

writeJson('.well-known/openid-configuration', {
  issuer: SITE_URL,
  note: `${SITE_NAME} does not operate an OpenID Connect provider. All resources are publicly accessible.`,
  public_site: true,
  authorization_endpoint: null,
  token_endpoint: null,
  userinfo_endpoint: null,
  jwks_uri: null,
  scopes_supported: [],
  response_types_supported: [],
  grant_types_supported: [],
  subject_types_supported: [],
  id_token_signing_alg_values_supported: []
});

writeJson('.well-known/acp.json', {
  protocol: { name: 'acp', version: '0.1.0' },
  name: SITE_NAME,
  description: SUMMARY,
  api_base_url: SITE_URL,
  homepage: SITE_URL,
  transports: ['https'],
  capabilities: { services: ['product-catalog', 'quotes', 'blog', 'faq'], ordering: 'human-checkout', payment_methods: commerce.payment, currency: 'AUD', minimum_order_aud: 250, free_shipping: true },
  contact: { email: ORDERS_EMAIL, url: abs('/contact') },
  legal: { age_restriction: 'none', region: 'AU', ships_to: 'Australia', product_type: legal.productType, compliance: legal.compliance }
});

writeJson('.well-known/ucp', {
  ucp: '1.0',
  protocol_version: '1.0',
  spec: 'https://ucp.dev/specification/overview/',
  schema: 'https://ucp.dev/schema/v1.json',
  site: SITE_URL,
  name: SITE_NAME,
  description: SUMMARY,
  services: [
    { id: 'product-catalog', type: 'catalog', url: abs('/shop'), description: 'Full prop money catalogue' },
    { id: 'quote', type: 'commerce', url: abs('/contact'), description: 'Bulk and custom quote requests' }
  ],
  capabilities: ['browse', 'inquiry', 'content'],
  endpoints: { catalog: abs('/shop'), contact: abs('/contact'), agent_skills: abs('/.well-known/agent-skills/index.json'), mcp_server_card: abs('/.well-known/mcp/server-card.json'), api_catalog: abs('/.well-known/api-catalog'), llms_txt: abs('/llms.txt') },
  currency: 'AUD',
  payment_methods: commerce.payment,
  legal: { age_restriction: 'none', product_type: legal.productType, compliance: legal.compliance }
});

console.log(`Prerendered ${pages.length} pages + 404, robots.txt, sitemap.xml, llms.txt, auth.md and .well-known agent files`);
