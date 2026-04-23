'use client';

/**
 * ProductCardSkeleton — Skeleton loader matching the ProductCard layout.
 *
 * Requirements: 15.8, 27.1
 *
 * - Mirrors the ProductCard structure: image (3:4 aspect), name, price, color swatches
 * - Uses shimmer animation to indicate loading state
 */

import Skeleton from '@/components/ui/Skeleton';

interface ProductCardSkeletonProps {
  /** Number of skeleton cards to render */
  count?: number;
}

function SingleProductCardSkeleton() {
  return (
    <article aria-hidden="true" aria-label="Loading product">
      {/* Image area — matches 3:4 aspect ratio of ProductCard */}
      <div className="relative w-full aspect-[3/4] bg-brand-primary/10 rounded-sm overflow-hidden">
        <Skeleton width="100%" height="100%" radius="0" />
      </div>

      {/* Product info */}
      <div className="mt-4 space-y-2">
        {/* Product name — matches font-serif text-lg */}
        <Skeleton width="75%" height="1.5rem" />

        {/* Price — matches font-sans text-base */}
        <Skeleton width="40%" height="1.25rem" />

        {/* Color swatches — 3 circles matching w-4 h-4 */}
        <div className="flex items-center gap-2">
          <Skeleton width="1rem" height="1rem" radius="50%" />
          <Skeleton width="1rem" height="1rem" radius="50%" />
          <Skeleton width="1rem" height="1rem" radius="50%" />
        </div>
      </div>
    </article>
  );
}

export default function ProductCardSkeleton({ count = 1 }: ProductCardSkeletonProps) {
  if (count === 1) {
    return <SingleProductCardSkeleton />;
  }

  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <SingleProductCardSkeleton key={i} />
      ))}
    </>
  );
}
