'use client';

/**
 * ProductCard — Compact product preview with 3D tilt effect and hover animations.
 *
 * Requirements: 4.2, 4.3, 4.4, 4.5, 4.7
 *
 * - Displays product image, name, price, and color swatches
 * - 3D tilt effect on hover (desktop)
 * - Scale to 103% on hover
 * - Lazy loading for images beyond viewport
 * - Click navigation to product detail page
 */

import { useRef, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import LazyImage from '@/components/ui/LazyImage';
import type { Product } from '@/types';

interface ProductCardProps {
  product: Product;
  /** Index in the grid — first 6 are eager-loaded, rest are lazy */
  index?: number;
  onQuickView?: (productId: string) => void;
}

interface TiltState {
  rotateX: number;
  rotateY: number;
}

// Colour hex map for swatches (matches products.json)
const COLOR_HEX: Record<string, string> = {
  sand: '#d8c3a5',
  moss: '#4a6741',
  carbon: '#2c2c2c',
};

export default function ProductCard({ product, index = 0, onQuickView }: ProductCardProps) {
  const [tilt, setTilt] = useState<TiltState>({ rotateX: 0, rotateY: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  // Req 4.7 — lazy load images beyond the first 6 products
  const loadingStrategy: 'eager' | 'lazy' = index < 6 ? 'eager' : 'lazy';

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    // Map to ±8 degrees
    const rotateY = ((x - centerX) / centerX) * 8;
    const rotateX = -((y - centerY) / centerY) * 8;
    setTilt({ rotateX, rotateY });
  };

  const handleMouseEnter = () => setIsHovered(true);

  const handleMouseLeave = () => {
    setIsHovered(false);
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  // Primary image — first in the images array
  const primaryImage = product.images[0];

  // Formatted price in INR
  const formattedPrice = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(product.price);

  return (
    <motion.article
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="group relative"
      aria-label={`${product.name}, ${formattedPrice}`}
    >
      <Link
        href={`/product/${product.slug}`}
        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary focus-visible:ring-offset-2 rounded-sm"
        aria-label={`View ${product.name} details`}
      >
        {/* Card container with 3D tilt */}
        <div
          ref={cardRef}
          onMouseMove={handleMouseMove}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          className="relative overflow-hidden rounded-sm bg-brand-secondary/10"
          style={{ perspective: '1000px' }}
        >
          {/* Req 4.2 — 3D tilt + Req 4.3 — scale 103% on hover */}
          <motion.div
            animate={{
              rotateX: tilt.rotateX,
              rotateY: tilt.rotateY,
              scale: isHovered ? 1.03 : 1,
            }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            style={{ transformStyle: 'preserve-3d' }}
          >
            {/* Product image */}
            <div className="relative w-full aspect-[3/4] bg-brand-secondary/20">
              {primaryImage ? (
                <LazyImage
                  src={primaryImage.url}
                  alt={primaryImage.alt}
                  fill
                  className="object-cover"
                  index={index}
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                />
              ) : (
                /* Placeholder when no image is available */
                <div
                  className="absolute inset-0 flex items-center justify-center"
                  aria-hidden="true"
                >
                  <div
                    className="w-24 h-24 rounded-full opacity-30"
                    style={{ backgroundColor: product.colors[0]?.hex ?? '#d8c3a5' }}
                  />
                </div>
              )}

              {/* Hover overlay */}
              <motion.div
                className="absolute inset-0 bg-brand-primary"
                animate={{ opacity: isHovered ? 0.08 : 0 }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </motion.div>
        </div>

        {/* Product info */}
        <div className="mt-4 space-y-2">
          {/* Name */}
          <h3 className="font-serif text-lg text-brand-primary leading-snug group-hover:opacity-80 transition-opacity">
            {product.name}
          </h3>

          {/* Price */}
          <p className="font-sans text-base font-medium text-brand-accent">
            {formattedPrice}
          </p>

          {/* Req 4.4 — Color swatches */}
          <div className="flex items-center gap-2" aria-label="Available colors">
            {product.colors.map((color) => (
              <span
                key={color.slug}
                className="w-4 h-4 rounded-full border border-black/10 flex-shrink-0"
                style={{ backgroundColor: COLOR_HEX[color.slug] ?? color.hex }}
                title={color.name}
                aria-label={color.name}
              />
            ))}
          </div>
        </div>
      </Link>

      {/* Quick view button (optional, shown on hover) */}
      {onQuickView && (
        <motion.button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            onQuickView(product.id);
          }}
          className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm text-brand-primary text-xs font-sans font-medium px-3 py-1.5 rounded-sm shadow-soft-sm min-h-[44px] min-w-[44px] flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary focus-visible:ring-offset-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: isHovered ? 1 : 0 }}
          transition={{ duration: 0.2 }}
          aria-label={`Quick view ${product.name}`}
        >
          Quick View
        </motion.button>
      )}
    </motion.article>
  );
}
