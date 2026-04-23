'use client';

/**
 * CartItemSkeleton — Skeleton loader matching the CartItem layout.
 *
 * Requirements: 15.8, 27.1
 *
 * - Mirrors the CartItem structure: image, name, color/size, price, quantity controls, line total
 * - Matches the flex layout and spacing of the actual CartItem component
 */

import Skeleton from '@/components/ui/Skeleton';

interface CartItemSkeletonProps {
  /** Number of skeleton items to render */
  count?: number;
}

function SingleCartItemSkeleton() {
  return (
    <div
      className="flex gap-4 md:gap-6 py-6 border-b border-brand-primary/10 last:border-b-0"
      aria-hidden="true"
      aria-label="Loading cart item"
    >
      {/* Product image — matches w-20 h-24 md:w-24 md:h-28 */}
      <div className="flex-shrink-0">
        <Skeleton
          width="5rem"
          height="6rem"
          radius="0.125rem"
          className="md:w-24 md:h-28"
        />
      </div>

      {/* Item details */}
      <div className="flex-1 min-w-0 flex flex-col justify-between">
        {/* Top row: name + remove button placeholder */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1 space-y-2">
            {/* Product name — matches font-serif text-base md:text-lg */}
            <Skeleton width="60%" height="1.375rem" />
            {/* Color · Size — matches text-sm */}
            <Skeleton width="45%" height="1rem" />
            {/* Price each — matches text-sm */}
            <Skeleton width="35%" height="1rem" />
          </div>

          {/* Remove button placeholder — matches min-h-[44px] min-w-[44px] */}
          <Skeleton width="2.75rem" height="2.75rem" radius="0.125rem" className="flex-shrink-0" />
        </div>

        {/* Bottom row: quantity controls + line total */}
        <div className="flex items-center justify-between mt-3">
          {/* Quantity stepper — matches border rounded-sm with 3 cells */}
          <div className="flex items-center border border-brand-primary/10 rounded-sm overflow-hidden">
            <Skeleton width="2.25rem" height="2.25rem" radius="0" />
            <Skeleton width="2.5rem" height="2.25rem" radius="0" />
            <Skeleton width="2.25rem" height="2.25rem" radius="0" />
          </div>

          {/* Line total — matches font-sans text-base font-semibold */}
          <Skeleton width="5rem" height="1.25rem" />
        </div>
      </div>
    </div>
  );
}

export default function CartItemSkeleton({ count = 1 }: CartItemSkeletonProps) {
  if (count === 1) {
    return <SingleCartItemSkeleton />;
  }

  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <SingleCartItemSkeleton key={i} />
      ))}
    </>
  );
}
