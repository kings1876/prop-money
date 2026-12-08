import React from 'react';
import { Product } from '../types';

interface ProductImageProps {
  product: Product;
  className?: string;
  showBadge?: boolean;
  noteCount?: number; // notes in the selected pack; the image always shows one 100-note stack
  eager?: boolean; // only for the page's LCP image (product page main photo, first hero slide)
  sizes?: string; // rendered width hint for picking the 600w or 1200w file
}

const CARD_SIZES = '(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw';

// Product photo if one is set (1200x800 WebP with 600w and AVIF siblings made by sharp), otherwise
// the illustration from scripts/generate-product-images.ts.
export const ProductImage: React.FC<ProductImageProps> = ({ product, className = '', showBadge = false, noteCount, eager = false, sizes = CARD_SIZES }) => {
  const alt = `${product.name} - prop note stack marked PROP COPY`;
  const base = product.image?.replace(/\.webp$/, '');
  const loading = {
    loading: eager ? ('eager' as const) : ('lazy' as const),
    decoding: eager ? ('sync' as const) : ('async' as const),
    ...(eager ? { fetchPriority: 'high' as const } : {})
  };
  return (
    <div className={`relative w-full h-full ${className}`}>
      {base ? (
        <picture>
          <source type="image/avif" srcSet={`${base}-600.avif 600w, ${base}.avif 1200w`} sizes={sizes} />
          <img
            src={product.image}
            srcSet={`${base}-600.webp 600w, ${product.image} 1200w`}
            sizes={sizes}
            alt={alt}
            width={1200}
            height={800}
            {...loading}
            className="w-full h-full object-contain bg-[#ECECEE]"
          />
        </picture>
      ) : (
        <img src={`/products/${product.slug}.svg`} alt={alt} width={1200} height={800} {...loading} className="w-full h-full object-cover" />
      )}
      {noteCount && noteCount > 100 && (
        <span className="absolute bottom-2 left-2 text-[10px] font-semibold px-2 py-0.5 rounded bg-black/70 text-white">
          Image shows 1 of {Math.ceil(noteCount / 100)} stacks
        </span>
      )}
      {showBadge && product.badge && (
        <span className="absolute top-2 right-2 text-[10px] font-bold tracking-wide px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 shadow-md">
          {product.badge}
        </span>
      )}
    </div>
  );
};
