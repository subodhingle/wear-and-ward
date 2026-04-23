'use client';

/**
 * Cart page — displays all cart items or an empty state message.
 *
 * Requirements: 9.1, 9.8
 *
 * - Shows all cart items with CartItem component (9.1)
 * - Shows "Your cart is empty" message with link to collection when cart is empty (9.8)
 * - Uses useHydration to prevent SSR hydration mismatches with Zustand
 * - Animated item list using Framer Motion AnimatePresence
 */

import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { useCartStore } from '@/stores/useCartStore';
import { useHydration } from '@/hooks/useHydration';
import CartItem from '@/components/cart/CartItem';
import CartSummary from '@/components/cart/CartSummary';

// ---------------------------------------------------------------------------
// Empty cart state
// ---------------------------------------------------------------------------

function EmptyCart() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="py-24 text-center"
      role="status"
      aria-live="polite"
      data-testid="empty-cart"
    >
      {/* Cart icon */}
      <div className="flex justify-center mb-6" aria-hidden="true">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="64"
          height="64"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-brand-primary/20"
          aria-hidden="true"
        >
          <circle cx="9" cy="21" r="1" />
          <circle cx="20" cy="21" r="1" />
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
        </svg>
      </div>

      <h2 className="font-serif text-2xl md:text-3xl text-brand-primary mb-3">
        Your cart is empty
      </h2>
      <p className="font-sans text-base text-brand-primary/60 mb-8 max-w-sm mx-auto">
        Looks like you haven&apos;t added anything yet. Explore our collection to find
        something you&apos;ll love.
      </p>
      <Link
        href="/collection"
        className="inline-flex items-center gap-2 py-3 px-8 bg-brand-primary text-brand-secondary font-sans font-medium text-base rounded-sm hover:opacity-90 active:scale-[0.98] transition-all duration-300 shadow-soft-sm min-h-[44px]"
        aria-label="Browse the collection"
      >
        Browse Collection
      </Link>
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// Cart page skeleton (shown before hydration)
// ---------------------------------------------------------------------------

function CartSkeleton() {
  return (
    <div className="animate-pulse" aria-label="Loading cart" aria-busy="true">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
        <div className="lg:col-span-2 space-y-6">
          {[1, 2].map((i) => (
            <div key={i} className="flex gap-4 py-6 border-b border-brand-primary/10">
              <div className="w-20 h-24 bg-brand-secondary/20 rounded-sm flex-shrink-0" />
              <div className="flex-1 space-y-3">
                <div className="h-5 bg-brand-secondary/20 rounded w-2/3" />
                <div className="h-4 bg-brand-secondary/20 rounded w-1/3" />
                <div className="h-9 bg-brand-secondary/20 rounded w-28 mt-4" />
              </div>
            </div>
          ))}
        </div>
        <div className="h-64 bg-brand-secondary/20 rounded-sm" />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Cart page
// ---------------------------------------------------------------------------

export default function CartPage() {
  const isHydrated = useHydration();
  const { items, subtotal, total } = useCartStore();

  return (
    <main className="bg-white min-h-screen" aria-label="Shopping cart">
      <div className="container-brand py-8 md:py-12 lg:py-16">
        {/* Page header */}
        <div className="mb-8 md:mb-10">
          <p className="text-brand-primary/60 text-sm font-sans tracking-[0.2em] uppercase mb-2">
            Wear &amp; Ward
          </p>
          <h1 className="font-serif text-4xl md:text-5xl text-brand-primary">
            Your Cart
          </h1>
        </div>

        {/* Content — wait for hydration to avoid mismatch */}
        {!isHydrated ? (
          <CartSkeleton />
        ) : items.length === 0 ? (
          <EmptyCart />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
            {/* Cart items list */}
            <section
              className="lg:col-span-2"
              aria-label="Cart items"
              data-testid="cart-items-list"
            >
              <AnimatePresence initial={false}>
                {items.map((item) => (
                  <CartItem key={item.id} item={item} />
                ))}
              </AnimatePresence>
            </section>

            {/* Order summary */}
            <aside aria-label="Order summary">
              <CartSummary subtotal={subtotal} total={total} />
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
