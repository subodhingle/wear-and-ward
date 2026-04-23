'use client';

/**
 * AddToCartButton — Add to cart with loading state, validation, and confirmation.
 *
 * Requirements: 8.1, 8.2, 8.3, 8.4, 8.5
 *
 * - Adds product to cart within 200ms when a valid variant is selected (8.1)
 * - Shows confirmation animation with checkmark for 1 second on success (8.2)
 * - Cart count in navbar updates via useCartStore (8.3)
 * - Displays "Please select a size" error when no size selected (8.4)
 * - Disabled for out-of-stock variants (8.5)
 */

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCartStore } from '@/stores/useCartStore';
import { useHydration } from '@/hooks/useHydration';
import type { Product, ProductVariant } from '@/types';

export interface AddToCartButtonProps {
  product: Product;
  selectedColor: string | null;
  selectedSize: string | null;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function getVariant(
  variants: ProductVariant[],
  color: string,
  size: string
): ProductVariant | undefined {
  return variants.find((v) => v.color === color && v.size === size);
}

// ---------------------------------------------------------------------------
// Checkmark icon (shown on success)
// ---------------------------------------------------------------------------

function CheckIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Loading spinner
// ---------------------------------------------------------------------------

function Spinner() {
  return (
    <span
      className="inline-block w-5 h-5 border-2 border-brand-secondary/40 border-t-brand-secondary rounded-full animate-spin"
      aria-hidden="true"
    />
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

type ButtonState = 'idle' | 'loading' | 'success';

export default function AddToCartButton({
  product,
  selectedColor,
  selectedSize,
}: AddToCartButtonProps) {
  const { addItem } = useCartStore();
  const isHydrated = useHydration();

  const [buttonState, setButtonState] = useState<ButtonState>('idle');
  const [validationError, setValidationError] = useState<string | null>(null);

  // Determine variant availability
  const activeVariant =
    selectedColor && selectedSize
      ? getVariant(product.variants, selectedColor, selectedSize)
      : undefined;

  const isOutOfStock = activeVariant ? activeVariant.stock === 0 : false;
  const hasValidSelection = Boolean(selectedColor && selectedSize);
  const isDisabled =
    !isHydrated ||
    buttonState === 'loading' ||
    buttonState === 'success' ||
    isOutOfStock;

  const handleAddToCart = useCallback(async () => {
    // Clear previous validation error
    setValidationError(null);

    // Validate: size must be selected (Req 8.4)
    if (!selectedSize) {
      setValidationError('Please select a size');
      return;
    }

    // Validate: color must be selected
    if (!selectedColor) {
      setValidationError('Please select a colour');
      return;
    }

    // Validate: variant must be in stock (Req 8.5)
    if (isOutOfStock) {
      setValidationError('This variant is out of stock');
      return;
    }

    // Add to cart (Req 8.1 — within 200ms, synchronous Zustand update)
    setButtonState('loading');

    // Small async tick to allow loading state to render, then add
    await new Promise<void>((resolve) => setTimeout(resolve, 80));

    addItem(product, { color: selectedColor, size: selectedSize });

    // Show success confirmation for 1 second (Req 8.2)
    setButtonState('success');
    setTimeout(() => {
      setButtonState('idle');
    }, 1000);
  }, [selectedColor, selectedSize, isOutOfStock, addItem, product]);

  // ── Button label and aria ──────────────────────────────────────────────────
  let ariaLabel: string;
  if (isOutOfStock) {
    ariaLabel = 'Out of stock — cannot add to cart';
  } else if (!hasValidSelection) {
    ariaLabel = 'Select colour and size to add to cart';
  } else if (buttonState === 'loading') {
    ariaLabel = 'Adding to cart…';
  } else if (buttonState === 'success') {
    ariaLabel = 'Added to cart';
  } else {
    ariaLabel = `Add ${product.name} to cart`;
  }

  // ── Button appearance ──────────────────────────────────────────────────────
  const baseClasses =
    'relative w-full py-4 px-6 font-sans font-medium text-base rounded-sm transition-all duration-300 min-h-[44px] overflow-hidden flex items-center justify-center gap-2';

  let variantClasses: string;
  if (isOutOfStock) {
    variantClasses = 'bg-brand-primary/20 text-brand-primary/40 cursor-not-allowed';
  } else if (buttonState === 'success') {
    variantClasses = 'bg-green-700 text-white cursor-default';
  } else if (!hasValidSelection) {
    variantClasses = 'bg-brand-primary/30 text-brand-secondary/60 cursor-not-allowed';
  } else {
    variantClasses =
      'bg-brand-primary text-brand-secondary hover:opacity-90 active:scale-[0.98] shadow-soft-sm cursor-pointer';
  }

  return (
    <div className="space-y-2">
      {/* ── Main button ─────────────────────────────────────────────────── */}
      <button
        type="button"
        onClick={handleAddToCart}
        disabled={isDisabled}
        aria-label={ariaLabel}
        aria-busy={buttonState === 'loading'}
        className={`${baseClasses} ${variantClasses}`}
      >
        <AnimatePresence mode="wait" initial={false}>
          {buttonState === 'loading' && (
            <motion.span
              key="loading"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.15 }}
              className="flex items-center gap-2"
            >
              <Spinner />
              <span>Adding…</span>
            </motion.span>
          )}

          {buttonState === 'success' && (
            <motion.span
              key="success"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.2, type: 'spring', stiffness: 300 }}
              className="flex items-center gap-2"
            >
              <CheckIcon />
              <span>Added to Cart</span>
            </motion.span>
          )}

          {buttonState === 'idle' && (
            <motion.span
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      {/* ── Validation error message (Req 8.4) ──────────────────────────── */}
      <AnimatePresence>
        {validationError && (
          <motion.p
            key="error"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
            className="font-sans text-xs text-red-500 text-center"
            role="alert"
            aria-live="assertive"
          >
            {validationError}
          </motion.p>
        )}
      </AnimatePresence>

      {/* ── "Please select a size" hint when nothing selected (Req 8.4) ─── */}
      {!validationError && !hasValidSelection && (
        <p
          className="font-sans text-xs text-brand-primary/50 text-center"
          role="status"
          aria-live="polite"
        >
          Please select a colour and size to continue
        </p>
      )}
    </div>
  );
}
