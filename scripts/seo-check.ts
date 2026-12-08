// SEO crosscheck (WebForge pre-ship gate). Runs against the prerendered build output in dist/ and
// exits non-zero on any failure, so a bad keyword mapping can never deploy.
// Run: npx tsx scripts/seo-check.ts   (also runs as part of `npm run build`)
import fs from 'node:fs';
import path from 'node:path';
import { allPages } from '../src/lib/seo.ts';

const DIST = path.resolve(import.meta.dirname, '..', 'dist');
const BANNED_IN_HEAD = /\b(fake|counterfeit|undetectable|indistinguishable)\b/i;
const tokens = (s: string) => s.toLowerCase().replace(/[$£€]/g, ' ').replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean);
const containsAll = (text: string, phrase: string) => { const t = new Set(tokens(text)); return tokens(phrase).every((w) => t.has(w)); };
const decode = (s: string) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

const errors: string[] = [];
const titles = new Map<string, string>(), descs = new Map<string, string>(), primaries = new Map<string, string>();
let checked = 0;

for (const m of allPages()) {
  const file = path.join(DIST, m.path === '/' ? 'index.html' : `${m.path.slice(1)}.html`);
  if (!fs.existsSync(file)) { errors.push(`${m.path}: prerendered file missing`); continue; }
  const html = fs.readFileSync(file, 'utf8');
  const title = decode((html.match(/<title>([^<]*)<\/title>/) || [])[1] || '');
  const desc = decode((html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '');
  const h1s = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((x) => decode(x[1].replace(/<[^>]+>/g, '')));
  const primary = m.keywords?.primary;
  const err = (msg: string) => errors.push(`${m.path}: ${msg}`);
  checked++;

  if (!primary) err('no primary keyword assigned');
  if (title.length > 60) err(`title ${title.length} chars (max 60): "${title}"`);
  if (desc.length < 120 || desc.length > 158) err(`meta description ${desc.length} chars (want 120-158)`);
  if (h1s.length !== 1) err(`${h1s.length} H1s (want exactly 1)`);
  if (primary) {
    if (!containsAll(title, primary)) err(`title missing primary "${primary}"`);
    if (!containsAll(desc, primary)) err(`description missing primary "${primary}"`);
    if (h1s[0] && !containsAll(h1s[0], primary)) err(`H1 missing primary "${primary}"`);
    if (primaries.has(primary)) err(`primary "${primary}" also used by ${primaries.get(primary)}`);
    primaries.set(primary, m.path);
  }
  for (const [label, text] of [['title', title], ['description', desc], ['H1', h1s[0] || '']] as const) {
    if (BANNED_IN_HEAD.test(text)) err(`banned term in ${label}: "${text}"`);
  }
  for (const phrase of m.keywords?.bodyOnly ?? []) {
    const body = decode((html.match(/<main>([\s\S]*?)<\/main>/) || [])[1] || '').toLowerCase();
    if (!body.includes(phrase.toLowerCase())) err(`body-only keyword "${phrase}" not found in page content`);
  }
  if (titles.has(title)) err(`duplicate title with ${titles.get(title)}`);
  if (descs.has(desc)) err(`duplicate description with ${descs.get(desc)}`);
  titles.set(title, m.path); descs.set(desc, m.path);
  for (const block of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(block[1]); } catch { err('invalid JSON-LD'); }
  }
}

if (errors.length) {
  console.error(`SEO check FAILED: ${errors.length} problem(s) across ${checked} pages`);
  for (const e of errors) console.error('  - ' + e);
  process.exit(1);
}
console.log(`SEO check passed: ${checked} pages, ${primaries.size} unique primary keywords, titles <= 60, descriptions 120-158, one keyword H1 each.`);
