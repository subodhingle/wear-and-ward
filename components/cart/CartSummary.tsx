'use client';

/**
 * CartSummary — displays order totals and checkout CTA.
 *
 * Requirements: 9.6, 10.1
 *
 * - Displays subtotal for all items (9.6)
 * - Displays ₹100 flat shipping cost (9.6)
 * - Displays total price (9.6)
 * - "Proceed to Checkout" button navigates to /checkout (10.1)
 */

import Link from 'next/link';

export interface CartSummaryProps {
  subtotal: number;
  total: number;
}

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
// CartSummary component
// ---------------------------------------------------------------------------

export default function CartSummary({ subtotal, total }: CartSummaryProps) {
  return (
    <div
      className="bg-brand-primary/5 rounded-sm p-6 space-y-4"
      aria-label="Order summary"
      data-testid="cart-summary"
    >
      <h2 className="font-serif text-xl text-brand-primary">Order Summary</h2>

      {/* Subtotal */}
      <div className="space-y-3 border-b border-brand-primary/10 pb-4">
        <div className="flex items-center justify-between">
          <span className="font-sans text-sm text-brand-primary/70">Subtotal</span>
          <span
            className="font-sans text-sm font-medium text-brand-primary"
            data-testid="cart-subtotal"
          >
            {formatPrice(subtotal)}
          </span>
        </div>

        {/* Shipping */}
        <div className="flex items-center justify-between">
          <span className="font-sans text-sm text-brand-primary/70">
            Shipping
            <span className="ml-1 text-xs text-brand-primary/40">(flat rate)</span>
          </span>
          <span
            className="font-sans text-sm font-medium text-brand-primary"
            data-testid="cart-shipping"
          >
            {subtotal > 0 ? formatPrice(SHIPPING_COST) : '—'}
          </span>
        </div>
      </div>

      {/* Total */}
      <div className="flex items-center justify-between">
        <span className="font-sans text-base font-semibold text-brand-primary">Total</span>
        <span
          className="font-sans text-lg font-bold text-brand-primary"
          data-testid="cart-total"
        >
          {formatPrice(total)}
        </span>
      </div>

      {/* Proceed to Checkout */}
      <Link
        href="/checkout"
        className="block w-full py-4 px-6 bg-brand-primary text-brand-secondary font-sans font-medium text-base text-center rounded-sm hover:opacity-90 active:scale-[0.98] transition-all duration-300 shadow-soft-sm min-h-[44px]"
        aria-label="Proceed to checkout"
        data-testid="checkout-button"
      >
        Proceed to Checkout
      </Link>

      {/* Shipping note */}
      <p className="font-sans text-xs text-brand-primary/40 text-center">
        Free returns within 30 days · Secure checkout
      </p>
    </div>
  );
}
