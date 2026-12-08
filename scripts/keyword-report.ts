// Generates docs/keyword-map.md from the live keyword map (src/data/keywords.ts via src/lib/seo.ts)
// and the merged research (docs/keywords-merged.csv). docs/ is never deployed.
// Run: npx tsx scripts/keyword-report.ts
import fs from 'node:fs';
import path from 'node:path';
import { allPages } from '../src/lib/seo.ts';

const ROOT = path.resolve(import.meta.dirname, '..');
const norm = (s: string) => s.toLowerCase().replace(/[$£€'’]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const cell = (s: string) => s.replace(/\|/g, '\\|');

// ---------- research
const csv = fs.readFileSync(path.join(ROOT, 'docs', 'keywords-merged.csv'), 'utf8').trim().split(/\r?\n/).slice(1);
const parseCsv = (line: string) => { const out: string[] = []; let cur = '', q = false; for (const ch of line) { if (ch === '"') q = !q; else if (ch === ',' && !q) { out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out; };
const research = csv.map(parseCsv).map((c) => ({ keyword: c[0], variants: c[1] ? c[1].split('; ') : [], intent: c[2], tier: c[3], au: c[4], us: c[6], uk: c[8], total: +c[10] || 0, source: c[11] }));

// ---------- pages
const pages = allPages();
const used = new Map<string, string>();
for (const p of pages) for (const k of [p.keywords?.primary, ...(p.keywords?.secondary ?? []), ...(p.keywords?.bodyOnly ?? [])]) if (k) used.set(norm(k), p.path);
const isUsed = (r: (typeof research)[number]) => [r.keyword, ...r.variants].some((k) => used.has(norm(k)));

const group = (title: string, ps: typeof pages) => [
  `### ${title}`, '',
  '| Page | Primary keyword | Supporting keywords | Title (chars) | Desc chars |',
  '|---|---|---|---|---|',
  ...ps.map((p) => `| \`${p.path}\` | **${cell(p.keywords?.primary ?? '-')}** | ${cell([...(p.keywords?.secondary ?? []), ...(p.keywords?.bodyOnly ?? []).map((b) => `${b} *(body only)*`)].join(', ') || '-')} | ${cell(p.title)} (${p.title.length}) | ${p.description.length} |`),
  ''
];

// ---------- content gaps (high-value research keywords not yet on any page)
const CLUSTERS: [string, RegExp][] = [
  ['Competitor brand terms (do not target)', /prop money inc|discount code|promo code|props cash|\.com/],
  ['Guide: prop money vs counterfeit, how to tell the difference', /counterfeit|how to (spot|tell|check|detect|identify|see)|how can you tell|real (vs|or) fake|vs real|detector|uv light|marker|pen\b|atm|look like|^fake (\$?\d|money australia|australian money|money$)|^money fake|fake .*(bill|note)s?$|caught with|what (happens|to do)|illegal|felony|jail|exchange/],
  ['Product + guide: money guns and cash cannons for music videos', /money gun|cash cannon/],
  ['Guide: play money vs film prop money (classrooms, Kmart, Big W)', /play money|kmart|classroom/],
  ['Guide: prop hire, film props and stage props in Australia', /prop hire|prop rental|movie prop|film prop|stage prop|theatre|theater/],
  ['Guide: making prop money look and feel real on camera', /look(s)? real|feel(s)? real|realistic|realest|real looking|real prop|real money prop|high quality|aged|full print|blank filler|motion picture/],
  ['Product/landing: prop money stacks, bundles and bulk packs', /stack|bundle|bulk|pack|wholesale|cheap/],
  ['Guide: where to buy prop money (online vs in store)', /where (to|can|do)|near me|nearby|buy/],
];
const gaps = research.filter((r) => !isUsed(r) && !/^Low fit/.test(r.tier)).sort((a, b) => b.total - a.total);
const clustered = new Map<string, typeof gaps>();
for (const r of gaps) { const c = CLUSTERS.find(([, re]) => re.test(r.keyword))?.[0] ?? 'Unclustered (review)'; clustered.set(c, [...(clustered.get(c) ?? []), r]); }

const today = new Date().toISOString().slice(0, 10);
const md = [
  '# Keyword map — Australia Prop Money', '',
  `Generated ${today} by \`npm run seo:report\` from \`src/data/keywords.ts\` (the live mapping) and \`docs/keywords-merged.csv\` (research). Do not edit by hand — edit \`src/data/keywords.ts\` and re-run.`, '',
  '## Rules', '',
  '- One primary keyword per page; no two pages share a primary (no cannibalisation).',
  '- Title ≤ 60 characters with the primary near the start; meta description 120–158 characters containing the primary; exactly one H1 containing the primary.',
  '- "fake"/"counterfeit" phrasing never goes in a title, description or H1. Where people search that way (e.g. "fake australian money prop"), it is used in body copy only, framed as prop money.',
  '- Enforced on every build by `scripts/seo-check.ts` (build fails on any violation).', '',
  '## Research summary', '',
  `- ${research.length} unique keywords (volume ≥ 10, KD ≤ 24) from Semrush (AU/US/UK) + OpenSEO (AU); see \`docs/keywords-merged.csv\`.`,
  '- Strongest (both tools agree): prop money, australian prop money, prop money australia, realistic fake money australia, buy fake money, fake money for sale, fake money detector.',
  '- Semrush rates the head terms harder than OpenSEO: australian prop money KD 30, prop money australia KD 27, prop money KD 33 — kept as primaries anyway because they are the core commercial terms.', '',
  `## Page keyword map (${pages.length} pages)`, '',
  ...group('Core pages', pages.filter((p) => !p.path.startsWith('/shop/') && !p.path.startsWith('/product/') && !p.path.startsWith('/blog/'))),
  ...group('Currency category pages', pages.filter((p) => p.path.startsWith('/shop/'))),
  ...group('Product pages', pages.filter((p) => p.path.startsWith('/product/'))),
  ...group('Blog posts', pages.filter((p) => p.path.startsWith('/blog/'))),
  '## Kept from the previous keyword map', '',
  'Retained because they still fit and the new research supports them: home → prop money australia; shop → prop money for sale; Australian Dollars → australian prop money; British Pounds → UK/British prop money; compliance → rba compliant prop money; legal guide → is prop money legal in australia. Changed: US Dollars (us prop money → american prop money, backed by "prop american money" 110/mo), FAQ (now targets "what is prop money", 260/mo), contact (now "prop money wholesale" + "custom prop money", 110/mo).', '',
  `## Content gaps — ${gaps.length} researched keywords not yet on any page`, '',
  'Grouped into the pages or posts that would capture them (highest total volume first, top 12 per group).', '',
  ...[...clustered.entries()].flatMap(([name, rows]) => [
    `### ${name} (${rows.length} keywords)`, '',
    '| Keyword | Intent | Total vol | AU / US / UK | Source |', '|---|---|---|---|---|',
    ...rows.slice(0, 12).map((r) => `| ${cell(r.keyword)} | ${r.intent} | ${r.total} | ${r.au || '-'} / ${r.us || '-'} / ${r.uk || '-'} | ${r.source} |`), ''
  ]),
  '## Excluded on purpose', '',
  '- Counterfeit buying/making/passing terms (e.g. "buy counterfeit money", "undetectable counterfeit money for sale", "how to make counterfeit money look real") — never targeted anywhere.',
  '- "Prop money without motion picture" variants (e.g. "realistic prop money without motion picture", 720/mo) — searchers want notes without the prop marking; contradicts how our notes are made.',
  '- Print-your-own terms ("printable", "print money", "template").',
  `- ${research.filter((r) => /^Low fit/.test(r.tier)).length} "Low fit" research keywords (movie-title props, novelty/personalised money, toy brands) — listed in the CSV, not mapped.`, ''
].join('\n');

fs.writeFileSync(path.join(ROOT, 'docs', 'keyword-map.md'), md);
console.log(`Wrote docs/keyword-map.md: ${pages.length} pages mapped, ${used.size} keywords in use, ${gaps.length} content-gap keywords in ${clustered.size} groups.`);
