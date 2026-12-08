# Report definitions

Saved by the small-business:report-builder skill. Rerun by asking for "the blog report".

### Blog posts report
Created:   2026-12-08
Last run:  2026-12-08
Cadence:   one-off per blog publish (run after writing, publishing or submitting any post or batch, per the user's CLAUDE.md)

Arguments: post slugs + publish date.

Metrics
- Per post: full URL, primary keyword, all supporting (secondary) keywords, body-only phrases. Source: src/data/keywords.ts (BLOG_KEYWORDS) + SITE_URL in src/lib/seo.ts
- Per post: words (article + FAQ), images, contextual links, product cards, quote forms, FAQs, SEO gate result. Source: src/data/blog.ts, wordCount() in src/lib/blog.ts, `npm run build` (scripts/seo-check.ts)
- Organic clicks / impressions per post. Source: Search Console (OpenSEO project 3f06d8e3-2bce-4e0b-9044-7db9b4be3b17). Write "n/a (Search Console)" while no property exists for the site
- Quote enquiries per post. Source: quote enquiries arriving via Web3Forms (source_page field). Write "n/a (quote enquiries)" while VITE_WEB3FORMS_KEY is unset
- Orders from blog. Source: Stripe. "n/a (Stripe)" while STRIPE_SECRET_KEY is unset
Grouping: by post
Comparison: versus the post before the change (git), and later versus the previous run
Period: as of the publish date; traffic window = since publish date
Never estimate traffic or leads.

Output: chat summary (what changed and what it means, max 3 findings) -> Data artifact https://claude.ai/artifact/XUUDuexZZjBLx4utGWa7tS -> XLSX in docs/reports/blog-rewrite-report-<date>.xlsx

Revisions:
  2026-12-08 — created for the 4-post rewrite (commit 69e9f1c)
