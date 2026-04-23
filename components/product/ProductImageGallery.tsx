'use client';

/**
 * ProductImageGallery — Product image gallery with main viewer, thumbnail strip,
 * swipe gestures for mobile, and navigation arrows for desktop.
 *
 * Requirements: 23.1, 23.2, 23.3, 23.4, 23.5, 23.6
 *
 * - Displays lifestyle images on the product detail page (23.1)
 * - Thumbnail strip below the main viewer (23.2)
 * - Clicking a thumbnail changes the main image (23.3)
 * - Swipe gestures for mobile navigation (23.4)
 * - Navigation arrows on desktop (23.5)
 * - Supports at least 3 lifestyle images per product (23.6)
 */

import { useState, useRef } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import type { ProductImage } from '@/types';

interface ProductImageGalleryProps {
  images: ProductImage[];
  productName: string;
}

export default function ProductImageGallery({
  images,
  productName,
}: ProductImageGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  // Touch tracking refs — avoid re-renders on every touch event
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  // ── Empty state ──────────────────────────────────────────────────────────────
  if (!images || images.length === 0) {
    return (
      <div className="relative w-full aspect-[4/5] rounded-sm bg-brand-secondary/10 flex items-center justify-center">
        <p className="font-sans text-sm text-brand-primary/50">No images available</p>
      </div>
    );
  }

  // ── Navigation helpers ───────────────────────────────────────────────────────
  const goToPrev = () => setActiveIndex((i) => Math.max(0, i - 1));
  const goToNext = () => setActiveIndex((i) => Math.min(images.length - 1, i + 1));

  const isFirst = activeIndex === 0;
  const isLast = activeIndex === images.length - 1;

  // ── Swipe gesture handlers (Req 23.4) ────────────────────────────────────────
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.changedTouches[0].clientX;
    touchEndX.current = null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    touchEndX.current = e.changedTouches[0].clientX;
    if (touchStartX.current === null || touchEndX.current === null) return;

    const distance = touchStartX.current - touchEndX.current;
    const SWIPE_THRESHOLD = 50;

    if (distance > SWIPE_THRESHOLD) {
      // Swiped left → next image
      goToNext();
    } else if (distance < -SWIPE_THRESHOLD) {
      // Swiped right → previous image
      goToPrev();
    }

    touchStartX.current = null;
    touchEndX.current = null;
  };

  // ── Keyboard navigation ──────────────────────────────────────────────────────
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goToPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goToNext();
    }
  };

  const activeImage = images[activeIndex];

  return (
    <div className="w-full">
      {/* ── Main image area ─────────────────────────────────────────────────── */}
      <div
        role="region"
        aria-label="Product image gallery"
        className="relative w-full aspect-[4/5] rounded-sm overflow-hidden bg-brand-secondary/10 outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Animated image swap */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeIndex}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="absolute inset-0"
          >
            <Image
              src={activeImage.url}
              alt={activeImage.alt}
              fill
              className="object-cover"
              priority={activeIndex === 0}
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </motion.div>
        </AnimatePresence>

        {/* ── Desktop navigation arrows (Req 23.5) — hidden on mobile ──────── */}
        {/* Left arrow */}
        <button
          type="button"
          onClick={goToPrev}
          disabled={isFirst}
          aria-label="Previous image"
          className={[
            'absolute left-3 top-1/2 -translate-y-1/2',
            'hidden md:flex',
            'w-10 h-10 rounded-full bg-white/80 backdrop-blur-sm',
            'items-center justify-center shadow-soft-sm',
            'hover:bg-white transition-colors',
            'min-h-[44px] min-w-[44px]',
            isFirst ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer',
          ].join(' ')}
        >
          {/* Chevron left */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="text-brand-primary"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        {/* Right arrow */}
        <button
          type="button"
          onClick={goToNext}
          disabled={isLast}
          aria-label="Next image"
          className={[
            'absolute right-3 top-1/2 -translate-y-1/2',
            'hidden md:flex',
            'w-10 h-10 rounded-full bg-white/80 backdrop-blur-sm',
            'items-center justify-center shadow-soft-sm',
            'hover:bg-white transition-colors',
            'min-h-[44px] min-w-[44px]',
            isLast ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer',
          ].join(' ')}
        >
          {/* Chevron right */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="text-brand-primary"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>

        {/* ── Mobile image counter — hidden on desktop ──────────────────────── */}
        <div
          aria-live="polite"
          aria-atomic="true"
          className="absolute bottom-3 right-3 md:hidden bg-black/50 text-white text-xs font-sans px-2 py-1 rounded"
        >
          {activeIndex + 1} / {images.length}
        </div>
      </div>

      {/* ── Thumbnail strip (Req 23.2, 23.3) ───────────────────────────────── */}
      <div
        role="tablist"
        aria-label={`${productName} image thumbnails`}
        className="flex gap-2 overflow-x-auto pb-1 mt-3"
      >
        {images.map((img, i) => (
          <button
            key={`${img.url}-${i}`}
            type="button"
            role="tab"
            aria-selected={i === activeIndex}
            aria-label={`View image ${i + 1}: ${img.alt}`}
            onClick={() => setActiveIndex(i)}
            className={[
              'relative flex-shrink-0 w-16 h-16 rounded-sm overflow-hidden border-2 transition-all duration-200',
              'min-h-[44px] min-w-[44px]',
              i === activeIndex
                ? 'border-brand-primary'
                : 'border-transparent opacity-60 hover:opacity-100',
            ].join(' ')}
          >
            <Image
              src={img.url}
              alt={img.alt}
              fill
              className="object-cover"
              sizes="64px"
            />
          </button>
        ))}
      </div>
    </div>
  );
}
