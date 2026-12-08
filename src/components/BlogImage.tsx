import React from 'react';
import { blogImage, blogSrcSet, BLOG_IMAGE_WIDTH, BLOG_IMAGE_HEIGHT, BLOG_IMAGE_SIZES } from '../lib/blog';

interface BlogImageProps {
  name: string; // file name in /public/blog, no extension
  alt: string;
  eager?: boolean; // only for the post's hero (LCP) image
  sizes?: string;
  className?: string;
}

// AVIF with WebP fallback at 800w and 1600w, intrinsic size set to avoid layout shift.
export const BlogImage: React.FC<BlogImageProps> = ({ name, alt, eager = false, sizes = BLOG_IMAGE_SIZES, className = '' }) => (
  <picture>
    <source srcSet={blogSrcSet(name, 'avif')} sizes={sizes} type="image/avif" />
    <img
      src={blogImage(name)}
      srcSet={blogSrcSet(name, 'webp')}
      sizes={sizes}
      alt={alt}
      width={BLOG_IMAGE_WIDTH}
      height={BLOG_IMAGE_HEIGHT}
      loading={eager ? 'eager' : 'lazy'}
      decoding={eager ? 'sync' : 'async'}
      {...(eager ? { fetchPriority: 'high' as const } : {})}
      className={`w-full h-full object-cover ${className}`}
    />
  </picture>
);
