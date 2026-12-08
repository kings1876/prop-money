import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { metaForPath, abs } from '../lib/seo';

const setMeta = (attr: 'name' | 'property', key: string, value: string) => {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = value;
};

// Keeps <head> in sync with the current route (titles, description, canonical, social tags, JSON-LD).
export const SeoManager = () => {
  const { pathname, search } = useLocation();

  useEffect(() => {
    const meta = metaForPath(pathname, search);
    document.title = meta.title;
    setMeta('name', 'description', meta.description);
    setMeta('name', 'robots', meta.noindex ? 'noindex, follow' : 'index, follow');
    setMeta('property', 'og:title', meta.title);
    setMeta('property', 'og:description', meta.description);
    setMeta('property', 'og:url', abs(meta.path));
    setMeta('property', 'og:image', meta.image);
    setMeta('property', 'og:type', meta.type === 'article' ? 'article' : meta.type === 'product' ? 'product' : 'website');
    setMeta('name', 'twitter:title', meta.title);
    setMeta('name', 'twitter:description', meta.description);
    setMeta('name', 'twitter:image', meta.image);

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = abs(meta.path);

    document.head.querySelectorAll('script[data-seo="jsonld"]').forEach((el) => el.remove());
    meta.jsonLd.forEach((data) => {
      const el = document.createElement('script');
      el.type = 'application/ld+json';
      el.dataset.seo = 'jsonld';
      el.textContent = JSON.stringify(data);
      document.head.appendChild(el);
    });
  }, [pathname, search]);

  return null;
};
