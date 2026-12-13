import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { BLOG_POSTS } from '../data/blog';
import { PRODUCTS } from '../data/products';
import { ArrowLeft, Calendar, Clock, BookOpen, ShieldCheck, ArrowRight, Share2, ShoppingBag, MessageSquareQuote, RefreshCw } from 'lucide-react';
import { BLOG_KEYWORDS } from '../data/keywords';
import { Product, ProductVariant, BlogBlock } from '../types';
import { ProductCard } from '../components/ProductCard';
import { BlogImage } from '../components/BlogImage';
import { QuoteForm } from '../components/QuoteForm';
import { parseInline, headingId, readTime } from '../lib/blog';

interface BlogPostPageProps {
  onAddToCart: (product: Product, quantity?: number, variant?: ProductVariant) => void;
}

// Renders text with [anchor](/path) links as router links.
const Inline: React.FC<{ text: string }> = ({ text }) => (
  <>
    {parseInline(text).map((part, i) =>
      part.href ? (
        <Link key={i} to={part.href} className="text-amber-300 underline decoration-amber-400/40 underline-offset-2 hover:text-amber-200 hover:decoration-amber-300">
          {part.text}
        </Link>
      ) : (
        <React.Fragment key={i}>{part.text}</React.Fragment>
      )
    )}
  </>
);

export const BlogPostPage: React.FC<BlogPostPageProps> = ({ onAddToCart }) => {
  const { slug } = useParams<{ slug: string }>();
  const post = BLOG_POSTS.find((p) => p.slug === slug);
  const [copied, setCopied] = React.useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  if (!post) {
    return (
      <div className="py-20 px-4 text-center bg-[#0B132B] min-h-screen text-slate-200">
        <div className="max-w-md mx-auto space-y-4">
          <BookOpen className="w-12 h-12 text-amber-400 mx-auto" />
          <h1 className="font-display font-bold text-2xl text-white">Article Not Found</h1>
          <p className="text-xs text-slate-400">
            The requested filmmaking guide or legal insight could not be found.
          </p>
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-amber-400 text-slate-950 font-bold text-xs hover:bg-amber-300 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Production Journal</span>
          </Link>
        </div>
      </div>
    );
  }

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: post.title,
        url: window.location.href
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const otherPosts = BLOG_POSTS.filter((p) => p.id !== post.id).slice(0, 3);
  const toc = post.blocks.filter((b): b is Extract<BlogBlock, { type: 'h2' }> => b.type === 'h2');
  const firstQuote = post.blocks.findIndex((b) => b.type === 'quote');

  const renderBlock = (block: BlogBlock, index: number) => {
    switch (block.type) {
      case 'p':
        return <p key={index}><Inline text={block.text} /></p>;
      case 'h2':
        return (
          <h2 key={index} id={headingId(block.text)} className="scroll-mt-24 font-display text-2xl sm:text-3xl font-bold text-white pt-4 leading-tight">
            {block.text}
          </h2>
        );
      case 'h3':
        return <h3 key={index} className="font-display text-lg font-bold text-white pt-2">{block.text}</h3>;
      case 'ul':
        return (
          <ul key={index} className="list-disc pl-5 space-y-2 marker:text-amber-400">
            {block.items.map((item, i) => <li key={i}><Inline text={item} /></li>)}
          </ul>
        );
      case 'img':
        return (
          <figure key={index} className="my-8">
            <div className="aspect-video overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
              <BlogImage name={block.src} alt={block.alt} />
            </div>
            {block.caption && <figcaption className="mt-2 text-xs text-slate-400">{block.caption}</figcaption>}
          </figure>
        );
      case 'products': {
        const products = block.slugs.map((s) => PRODUCTS.find((p) => p.slug === s)).filter((p): p is Product => !!p);
        return (
          <section key={index} aria-label={block.heading} className="my-10 rounded-2xl border border-slate-800 bg-[#0E162F] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
              <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-amber-400" /> {block.heading}
              </h3>
              <span className="text-xs text-slate-400">From $39 a stack · minimum order $250 · free shipping</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} onAddToCart={(prod, v) => onAddToCart(prod, 1, v)} />
              ))}
            </div>
          </section>
        );
      }
      case 'quote':
        return (
          <div key={index} id={index === firstQuote ? 'quote' : undefined} className="scroll-mt-24">
            <QuoteForm heading={block.heading} text={block.text} source={post.slug} />
          </div>
        );
      case 'callout':
        return (
          <p key={index} className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 text-xs text-slate-400">
            {block.text}
          </p>
        );
    }
  };

  return (
    <div className="py-10 bg-[#0B132B] min-h-screen text-slate-200">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">

        {/* Breadcrumb Navigation */}
        <nav className="flex items-center gap-2 text-xs text-slate-400 min-w-0">
          <Link to="/" className="hover:text-amber-400 transition-colors">Home</Link>
          <span aria-hidden="true" className="text-slate-600">/</span>
          <Link to="/blog" className="hover:text-amber-400 transition-colors">Blog</Link>
          <span aria-hidden="true" className="text-slate-600">/</span>
          <span className="text-slate-200 font-medium truncate">{post.title}</span>
        </nav>

        {/* Article Header */}
        <header className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="px-3 py-1 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-300 font-semibold">
              {post.category}
            </span>

            <button
              onClick={handleShare}
              className="flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors cursor-pointer text-xs"
            >
              <Share2 className="w-4 h-4" />
              <span>{copied ? 'Link Copied!' : 'Share Article'}</span>
            </button>
          </div>

          <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl text-white tracking-tight leading-tight [text-wrap:balance]">
            {BLOG_KEYWORDS[post.slug]?.h1 ?? post.title}
          </h1>

          {/* Author & Timestamp Bar */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-400 pt-2">
            <div className="flex items-center gap-2 text-slate-300">
              <div className="w-8 h-8 rounded-full bg-amber-400 text-slate-950 font-bold flex items-center justify-center text-xs">
                AU
              </div>
              <div>
                <span className="font-semibold text-white block">{post.author}</span>
                <span className="text-[11px] text-slate-400">{post.authorRole}</span>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-500" />
              <span>{post.date}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
              <span>Updated {post.updated}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-500" />
              <span>{readTime(post)}</span>
            </div>
          </div>
        </header>

        {/* Hero image (LCP) */}
        <div className="aspect-video overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 -mt-2">
          <BlogImage name={post.image} alt={post.imageAlt} eager />
        </div>

        {/* Quick conversion strip */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            to="/shop"
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-amber-400 hover:bg-amber-300 px-5 py-3 text-sm font-bold text-slate-950 transition-colors"
          >
            <ShoppingBag className="w-4 h-4" /> Shop prop money from $39
          </Link>
          <a
            href="#quote"
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg border border-amber-400/50 hover:bg-amber-400/10 px-5 py-3 text-sm font-bold text-amber-300 transition-colors"
          >
            <MessageSquareQuote className="w-4 h-4" /> Get a free quote
          </a>
        </div>

        {/* Table of contents */}
        <nav aria-label="On this page" className="rounded-xl border border-slate-800 bg-[#0E162F] p-5">
          <span className="text-xs font-bold uppercase tracking-widest text-amber-400">On this page</span>
          <ol className="mt-3 grid gap-1.5 sm:grid-cols-2 text-sm list-decimal pl-5 marker:text-slate-500">
            {toc.map((h) => (
              <li key={h.text}>
                <a href={`#${headingId(h.text)}`} className="text-slate-300 hover:text-amber-300 transition-colors">{h.text}</a>
              </li>
            ))}
            <li><a href="#faq" className="text-slate-300 hover:text-amber-300 transition-colors">Frequently asked questions</a></li>
          </ol>
        </nav>

        {/* Article Body */}
        <article className="max-w-none space-y-5 text-base sm:text-[17px] text-slate-300 leading-relaxed font-sans">
          {post.blocks.map(renderBlock)}

          {/* FAQ */}
          <section aria-labelledby="faq" className="pt-6">
            <h2 id="faq" className="scroll-mt-24 font-display text-2xl sm:text-3xl font-bold text-white leading-tight mb-4">
              Frequently asked questions
            </h2>
            <div className="divide-y divide-slate-800 rounded-xl border border-slate-800 bg-[#0E162F]">
              {post.faqs.map((f) => (
                <div key={f.q} className="p-5">
                  <h3 className="font-semibold text-white">{f.q}</h3>
                  <p className="mt-2 text-sm text-slate-300 leading-relaxed">{f.a}</p>
                </div>
              ))}
            </div>
          </section>
        </article>

        {/* Legal Disclaimer Box */}
        <div className="p-5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-400 space-y-2">
          <div className="flex items-center gap-2 text-amber-300 font-bold">
            <ShieldCheck className="w-4 h-4" />
            <span>Important Commonwealth Regulatory Note</span>
          </div>
          <p>
            The guidance provided here is for informational and educational purposes for theatrical and cinema productions operating within Australia. Producers and prop coordinators must ensure compliance with the <em>Crimes (Currency) Act 1981 (Cth)</em> and local filming permits when staging cash scenes in public spaces.
          </p>
        </div>

        {/* Action Callout */}
        <div className="p-8 rounded-2xl bg-gradient-to-r from-[#121B38] to-[#1C2541] border border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="font-display font-bold text-lg text-white">
              Ready to equip your production?
            </h2>
            <p className="text-xs text-slate-300 mt-1">
              One-sided, 75% scale prop notes in AUD, USD, EUR, GBP and CAD, dispatched same day before 2:00 PM AEST.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <Link
              to="/shop"
              className="px-6 py-3 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs text-center whitespace-nowrap transition-colors shadow-lg"
            >
              Browse Prop Stacks
            </Link>
            <Link
              to="/contact"
              className="px-6 py-3 rounded-lg border border-slate-600 hover:border-amber-400 text-white font-bold text-xs text-center whitespace-nowrap transition-colors"
            >
              Contact Us
            </Link>
          </div>
        </div>

        {/* More Articles */}
        <div className="space-y-6 pt-6 border-t border-slate-800">
          <h2 className="font-display text-xl font-bold text-white">
            More Filmmaking Guides & Resources
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {otherPosts.map((p) => (
              <Link
                key={p.id}
                to={`/blog/${p.slug}`}
                className="bg-[#0E162F] hover:bg-[#121B38] border border-slate-800 hover:border-slate-700 rounded-xl overflow-hidden transition-all flex flex-col group"
              >
                <div className="aspect-video overflow-hidden bg-slate-900">
                  <BlogImage name={p.image} alt={p.imageAlt} className="transition-transform duration-500 group-hover:scale-105" />
                </div>
                <div className="p-5 flex flex-1 flex-col justify-between">
                  <div>
                    <span className="text-[11px] font-semibold text-amber-400 block mb-2">
                      {p.category}
                    </span>
                    <h3 className="font-bold text-sm text-white group-hover:text-amber-300 transition-colors leading-snug line-clamp-2">
                      {p.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-2 line-clamp-2">
                      {p.excerpt}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                    <span>{readTime(p)}</span>
                    <span className="text-amber-400 group-hover:translate-x-1 transition-transform flex items-center gap-1 font-medium">
                      Read <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
