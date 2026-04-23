'use client';

/**
 * CartItem — displays a single cart item with quantity controls and remove button.
 *
 * Requirements: 9.1, 9.2, 9.3, 9.4, 9.7
 *
 * - Displays item image, name, color, size, quantity, price, and line total (9.1)
 * - Quantity increment/decrement buttons (9.2, 9.3)
 * - Remove button (9.4)
 * - Optimistic UI updates via Zustand (9.7)
 * - Animated removal using Framer Motion (9.7)
 */

import Image from 'next/image';
import { motion } from 'framer-motion';
import { useCartStore } from '@/stores/useCartStore';
import type { CartItem as CartItemType } from '@/types';

export interface CartItemProps {
  item: CartItemType;
}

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
// Icons
// ---------------------------------------------------------------------------

function MinusIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// CartItem component
// ---------------------------------------------------------------------------

export default function CartItem({ item }: CartItemProps) {
  const { updateQuantity, removeItem } = useCartStore();

  const handleDecrement = () => {
    // updateQuantity removes item when quantity reaches 0
    updateQuantity(item.id, item.quantity - 1);
  };

  const handleIncrement = () => {
    updateQuantity(item.id, item.quantity + 1);
  };

  const handleRemove = () => {
    removeItem(item.id);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -40, transition: { duration: 0.25 } }}
      transition={{ duration: 0.3 }}
      className="flex gap-4 md:gap-6 py-6 border-b border-brand-primary/10 last:border-b-0"
      data-testid="cart-item"
      aria-label={`${item.name}, ${item.color}, size ${item.size}`}
    >
      {/* Product image */}
      <div className="relative w-20 h-24 md:w-24 md:h-28 flex-shrink-0 bg-brand-secondary/20 rounded-sm overflow-hidden">
        <Image
          src={item.image}
          alt={item.name}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 80px, 96px"
        />
      </div>

      {/* Item details */}
      <div className="flex-1 min-w-0 flex flex-col justify-between">
        <div className="flex items-start justify-between gap-2">
          {/* Name, color, size */}
          <div className="min-w-0">
            <h3 className="font-serif text-base md:text-lg text-brand-primary leading-tight truncate">
              {item.name}
            </h3>
            <p className="font-sans text-sm text-brand-primary/60 mt-1 capitalize">
              {item.color} · Size {item.size}
            </p>
            <p className="font-sans text-sm text-brand-primary/60 mt-0.5">
              {formatPrice(item.price)} each
            </p>
          </div>

          {/* Remove button */}
          <button
            type="button"
            onClick={handleRemove}
            aria-label={`Remove ${item.name} from cart`}
            className="flex-shrink-0 p-2 text-brand-primary/40 hover:text-red-500 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center rounded-sm"
          >
            <TrashIcon />
          </button>
        </div>

        {/* Quantity controls + line total */}
        <div className="flex items-center justify-between mt-3">
          {/* Quantity stepper */}
          <div
            className="flex items-center border border-brand-primary/20 rounded-sm"
            role="group"
            aria-label={`Quantity for ${item.name}`}
          >
            <button
              type="button"
              onClick={handleDecrement}
              aria-label="Decrease quantity"
              className="w-9 h-9 flex items-center justify-center text-brand-primary/60 hover:text-brand-primary hover:bg-brand-primary/5 transition-colors disabled:opacity-30"
              disabled={item.quantity <= 1}
            >
              <MinusIcon />
            </button>

            <span
              className="w-10 text-center font-sans text-sm font-medium text-brand-primary select-none"
              aria-label={`Quantity: ${item.quantity}`}
            >
              {item.quantity}
            </span>

            <button
              type="button"
              onClick={handleIncrement}
              aria-label="Increase quantity"
              className="w-9 h-9 flex items-center justify-center text-brand-primary/60 hover:text-brand-primary hover:bg-brand-primary/5 transition-colors"
            >
              <PlusIcon />
            </button>
          </div>

          {/* Line total */}
          <p
            className="font-sans text-base font-semibold text-brand-primary"
            aria-label={`Line total: ${formatPrice(item.subtotal)}`}
          >
            {formatPrice(item.subtotal)}
          </p>
        </div>
      </div>
    </motion.div>
  );
}
