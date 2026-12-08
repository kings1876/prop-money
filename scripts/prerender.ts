// Build-time prerender: writes a static HTML file per route with its own <title>, meta description,
// canonical, Open Graph/Twitter tags, JSON-LD and crawlable body content, plus robots.txt,
// sitemap.xml and llms.txt. The React app takes over in the browser as usual.
// Run after `vite build` (see package.json "build").
import fs from 'node:fs';
import path from 'node:path';
import { allPages, abs, SITE_URL, SITE_NAME, PageMeta, productImage, categoryPath, CATEGORY_SLUGS } from '../src/lib/seo.ts';
import { PRODUCTS } from '../src/data/products.ts';
import { BLOG_POSTS } from '../src/data/blog.ts';
import { blogImage } from '../src/lib/blog.ts';

const DIST = path.resolve(import.meta.dirname, '..', 'dist');
const shell = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Plain SPA shell used as the fallback for routes that are not prerendered (e.g. /checkout).
fs.writeFileSync(path.join(DIST, 'app.html'), shell);

const headFor = (m: PageMeta) => {
  const url = abs(m.path);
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
  if (m.body) {
    // Crawlable content inside #root; React replaces it when the app mounts.
    const nav = `<nav><a href="/">Home</a> · <a href="/shop">Shop</a> · ${Object.entries(CATEGORY_SLUGS)
      .map(([name, slug]) => `<a href="/shop/${slug}">${esc(name)}</a>`)
      .join(' · ')} · <a href="/blog">Blog</a> · <a href="/faq">FAQ</a> · <a href="/compliance">Legal compliance</a> · <a href="/contact">Contact</a></nav>`;
    html = html.replace(
      /<div id="root"><\/div>/,
      `<div id="root"><div class="seo-prerender">${nav}<main><h1>${esc(m.body.h1)}</h1>\n${m.body.html}</main></div></div>`
    );
  }
  return html;
};

const pages = allPages();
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

Sitemap: ${SITE_URL}/sitemap.xml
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
const priority = (p: string) => (p === '/' ? '1.0' : p === '/shop' || p.startsWith('/shop/') ? '0.9' : p.startsWith('/product/') ? '0.8' : p.startsWith('/blog') ? '0.6' : '0.4');
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${pages
  .filter((m) => !m.noindex)
  .map((m) => `  <url>\n    <loc>${abs(m.path)}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${priority(m.path)}</priority>${imageFor(m.path)}\n  </url>`)
  .join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(DIST, 'sitemap.xml'), sitemap);

// ---------------------------------------------------------------- llms.txt
const llms = `# ${SITE_NAME}

> Australian online store selling prop money for film, TV, theatre, music videos, photography and training. Every note is printed on one side only at 75% of genuine size with a large red "PROP COPY" marking, following Reserve Bank of Australia reproduction guidelines and the Crimes (Currency) Act 1981. Prop money is not legal tender.

- Prices are per stack of notes, not a share of face value: 100-note stacks from $39 AUD.
- Shipping: tracked Australia-wide, $12.95 flat, free over $150.
- Payment: card (Stripe) or production invoice (EFT).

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
`;
fs.writeFileSync(path.join(DIST, 'llms.txt'), llms);

console.log(`Prerendered ${pages.length} pages + robots.txt, sitemap.xml, llms.txt`);
