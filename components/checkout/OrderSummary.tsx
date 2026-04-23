'use client';

/**
 * OrderSummary — displays cart items and pricing breakdown in the checkout sidebar.
 *
 * Requirements: 10.4
 *
 * - Displays all cart items with image, name, color, size, quantity, and line price (10.4)
 * - Displays subtotal, ₹100 flat shipping, and total (10.4)
 * - Uses useCartStore for data (10.4)
 */

import Image from 'next/image';
import { useCartStore } from '@/stores/useCartStore';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const SHIPPING_COST = 100; // ₹100 flat rate

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatPrice(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

// ---------------------------------------------------------------------------
// OrderSummary component
// ---------------------------------------------------------------------------

export default function OrderSummary() {
  const { items, subtotal, total } = useCartStore();

  return (
    <aside
      aria-label="Order summary"
      className="bg-brand-primary/5 rounded-sm p-6"
    >
      <h2 className="font-serif text-xl text-brand-primary mb-5">Order Summary</h2>

      {/* Cart items list */}
      <ul className="space-y-4 mb-6" aria-label="Items in your order">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex gap-3 items-start"
            aria-label={`${item.name}, ${item.color}, size ${item.size}, quantity ${item.quantity}`}
          >
            {/* Item image */}
            <div className="relative w-14 h-16 flex-shrink-0 bg-brand-secondary/20 rounded-sm overflow-hidden">
              <Image
                src={item.image}
                alt={item.name}
                fill
                className="object-cover"
                sizes="56px"
              />
            </div>

            {/* Item details */}
            <div className="flex-1 min-w-0">
              <p className="font-sans text-sm font-medium text-brand-primary leading-tight truncate">
                {item.name}
              </p>
              <p className="font-sans text-xs text-brand-primary/60 mt-0.5 capitalize">
                {item.color} · Size {item.size}
              </p>
              <p className="font-sans text-xs text-brand-primary/60 mt-0.5">
                Qty: {item.quantity}
              </p>
            </div>

            {/* Line price */}
            <p
              className="font-sans text-sm font-semibold text-brand-primary flex-shrink-0"
              aria-label={`Line total: ${formatPrice(item.subtotal)}`}
            >
              {formatPrice(item.subtotal)}
            </p>
          </li>
        ))}
      </ul>

      {/* Pricing breakdown */}
      <div className="border-t border-brand-primary/10 pt-4 space-y-3">
        {/* Subtotal */}
        <div className="flex items-center justify-between">
          <span className="font-sans text-sm text-brand-primary/70">Subtotal</span>
          <span className="font-sans text-sm font-medium text-brand-primary">
            {formatPrice(subtotal)}
          </span>
        </div>

        {/* Shipping */}
        <div className="flex items-center justify-between">
          <span className="font-sans text-sm text-brand-primary/70">
            Shipping
            <span className="ml-1 text-xs text-brand-primary/40">(flat rate)</span>
          </span>
          <span className="font-sans text-sm font-medium text-brand-primary">
            {formatPrice(SHIPPING_COST)}
          </span>
        </div>

        {/* Total */}
        <div className="flex items-center justify-between border-t border-brand-primary/10 pt-3">
          <span className="font-sans text-base font-semibold text-brand-primary">Total</span>
          <span className="font-sans text-lg font-bold text-brand-primary">
            {formatPrice(total)}
          </span>
        </div>
      </div>
    </aside>
  );
}
