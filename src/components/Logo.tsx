import React from 'react';

interface LogoProps {
  className?: string; // set the rendered height here (e.g. "h-10 sm:h-12"); width follows the 3.1:1 ratio
}

// Brand logo (owner-supplied artwork, black background cut out to transparent). Files in
// public/brand: 96px-tall for normal screens, 192px for retina, AVIF with WebP fallback.
export const Logo: React.FC<LogoProps> = ({ className = 'h-10' }) => (
  <picture>
    <source type="image/avif" srcSet="/brand/logo-96.avif 1x, /brand/logo-192.avif 2x" />
    <img
      src="/brand/logo-96.webp"
      srcSet="/brand/logo-96.webp 1x, /brand/logo-192.webp 2x"
      alt="Australia Prop Money"
      width={298}
      height={96}
      decoding="async"
      className={`w-auto ${className}`}
    />
  </picture>
);
