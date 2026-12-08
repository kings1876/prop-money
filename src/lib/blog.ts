// Shared helpers for blog posts, used by the React pages and the build-time prerender.
import { BlogPost } from '../types';

export const BLOG_IMAGE_WIDTH = 1600;
export const BLOG_IMAGE_HEIGHT = 900;
export const blogImage = (name: string, ext: 'webp' | 'avif' | 'jpg' = 'webp') => `/blog/${name}.${ext}`;
export const blogOgImage = (name: string) => `/blog/og/${name}.jpg`; // 1200x630 social card
/** 800w and 1600w files for srcset (the article column is at most ~850px wide). */
export const blogSrcSet = (name: string, ext: 'webp' | 'avif') => `/blog/${name}-800.${ext} 800w, /blog/${name}.${ext} 1600w`;
export const BLOG_IMAGE_SIZES = '(min-width: 896px) 850px, 100vw';

export type InlinePart = { text: string; href?: string };

/** Splits "see [our stacks](/shop) today" into plain and linked parts. */
export const parseInline = (text: string): InlinePart[] => {
  const parts: InlinePart[] = [];
  const re = /\[([^\]]+)\]\(([^)]+)\)/g;
  let last = 0;
  for (const m of text.matchAll(re)) {
    if (m.index! > last) parts.push({ text: text.slice(last, m.index) });
    parts.push({ text: m[1], href: m[2] });
    last = m.index! + m[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last) });
  return parts;
};

export const plainText = (text: string) => parseInline(text).map((p) => p.text).join('');

/** Anchor id for a heading, used by the table of contents. */
export const headingId = (text: string) =>
  plainText(text).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const postText = (post: BlogPost) =>
  [
    ...post.blocks.flatMap((b) =>
      b.type === 'ul' ? b.items : b.type === 'img' || b.type === 'products' ? [] : b.type === 'quote' ? [b.heading, b.text] : [b.text]
    ),
    ...post.faqs.flatMap((f) => [f.q, f.a])
  ].map(plainText).join(' ');

export const wordCount = (post: BlogPost) => postText(post).split(/\s+/).filter(Boolean).length;
export const readTime = (post: BlogPost) => `${Math.max(1, Math.round(wordCount(post) / 220))} min read`;
