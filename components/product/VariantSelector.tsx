'use client';

/**
 * VariantSelector — Color swatch and size button selector for product variants.
 *
 * Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7
 *
 * - Displays color swatches for all available colors (Sand, Moss, Carbon) (7.1)
 * - Displays size buttons for all available sizes (S, M, L, XL) (7.2)
 * - Highlights selected color and size (7.3, 7.4)
 * - Disables out-of-stock variants and shows "Out of Stock" label (7.5)
 * - Displays selected variant price (7.6)
 * - Shows "Please select a size" prompt when no size selected (7.7)
 * - Calls onColorChange to update the 3D viewer when color changes (7.3)
 */

import type { Color, Size, ProductVariant } from '@/types';

export interface VariantSelectorProps {
  colors: Color[];
  sizes: Size[];
  variants: ProductVariant[];
  selectedColor: string | null;
  selectedSize: string | null;
  price: number;
  currency?: string;
  onColorChange: (colorSlug: string) => void;
  onSizeChange: (sizeName: string) => void;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Returns the stock count for a given color+size combination.
 * Returns 0 if the variant doesn't exist (treated as out of stock).
 */
function getStock(
  variants: ProductVariant[],
  color: string,
  size: string
): number {
  const variant = variants.find((v) => v.color === color && v.size === size);
  return variant?.stock ?? 0;
}

/**
 * Returns true if ANY size is in stock for the given color.
 * Used to determine whether a color swatch should be shown as available.
 */
function isColorAvailable(variants: ProductVariant[], color: string): boolean {
  return variants.some((v) => v.color === color && v.stock > 0);
}

/**
 * Returns true if the given size is in stock for the currently selected color.
 * If no color is selected, returns true (don't pre-disable sizes).
 */
function isSizeAvailable(
  variants: ProductVariant[],
  color: string | null,
  size: string
): boolean {
  if (!color) return true;
  return getStock(variants, color, size) > 0;
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

interface ColorSwatchProps {
  color: Color;
  isSelected: boolean;
  isAvailable: boolean;
  onSelect: (slug: string) => void;
}

function ColorSwatch({ color, isSelected, isAvailable, onSelect }: ColorSwatchProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(color.slug)}
      aria-label={`Select colour: ${color.name}${!isAvailable ? ' (out of stock)' : ''}`}
      aria-pressed={isSelected}
      disabled={!isAvailable}
      title={color.name}
      className={[
        'relative flex items-center justify-center rounded-full transition-all duration-200',
        'min-h-[44px] min-w-[44px] w-11 h-11',
        isSelected
          ? 'ring-2 ring-offset-2 ring-brand-primary scale-110 shadow-soft-sm'
          : 'ring-1 ring-transparent hover:ring-brand-primary/40',
        !isAvailable ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer',
      ].join(' ')}
    >
      {/* Color circle */}
      <span
        className="w-7 h-7 rounded-full block"
        style={{ backgroundColor: color.hex }}
        aria-hidden="true"
      />
      {/* Diagonal strike-through for unavailable colors */}
      {!isAvailable && (
        <span
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
          aria-hidden="true"
        >
          <span className="block w-[1px] h-8 bg-brand-primary/40 rotate-45" />
        </span>
      )}
    </button>
  );
}

interface SizeButtonProps {
  size: Size;
  isSelected: boolean;
  isAvailable: boolean;
  onSelect: (name: string) => void;
}

function SizeButton({ size, isSelected, isAvailable, onSelect }: SizeButtonProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(size.name)}
      aria-label={`Select size: ${size.name}${!isAvailable ? ' — Out of Stock' : ''}`}
      aria-pressed={isSelected}
      disabled={!isAvailable}
      className={[
        'relative px-4 py-2 font-sans text-sm font-medium rounded-sm border transition-all duration-200',
        'min-h-[44px] min-w-[44px]',
        isSelected
          ? 'bg-brand-primary text-brand-secondary border-brand-primary'
          : isAvailable
          ? 'bg-transparent text-brand-primary border-brand-primary/30 hover:border-brand-primary'
          : 'bg-transparent text-brand-primary/30 border-brand-primary/15 cursor-not-allowed',
      ].join(' ')}
    >
      {size.name}
      {/* Out of stock diagonal line */}
      {!isAvailable && (
        <span
          className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden rounded-sm"
          aria-hidden="true"
        >
          <span className="block w-[1px] h-full bg-brand-primary/20 rotate-45 scale-y-150" />
        </span>
      )}
    </button>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export default function VariantSelector({
  colors,
  sizes,
  variants,
  selectedColor,
  selectedSize,
  price,
  currency = 'INR',
  onColorChange,
  onSizeChange,
}: VariantSelectorProps) {
  // Determine the effective price (could be overridden per variant)
  const activeVariant =
    selectedColor && selectedSize
      ? variants.find((v) => v.color === selectedColor && v.size === selectedSize)
      : null;
  const displayPrice = activeVariant?.price ?? price;

  const formattedPrice = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(displayPrice);

  // Is the currently selected color+size combination out of stock?
  const selectedVariantOutOfStock =
    selectedColor && selectedSize
      ? getStock(variants, selectedColor, selectedSize) === 0
      : false;

  return (
    <div className="space-y-5" aria-label="Product variant selector">
      {/* ── Price display (Req 7.6) ─────────────────────────────────────── */}
      <p
        className="font-sans text-2xl font-medium text-brand-accent"
        aria-label={`Price: ${formattedPrice}`}
      >
        {formattedPrice}
      </p>

      {/* ── Color selection (Req 7.1, 7.3) ──────────────────────────────── */}
      <div>
        <p className="font-sans text-sm font-medium text-brand-primary/70 mb-2 tracking-wide uppercase">
          Colour
          {selectedColor && (
            <span className="ml-2 normal-case font-normal text-brand-primary capitalize">
              — {colors.find((c) => c.slug === selectedColor)?.name ?? selectedColor}
            </span>
          )}
        </p>
        <div
          className="flex gap-3 flex-wrap"
          role="group"
          aria-label="Select colour"
        >
          {colors.map((color) => (
            <ColorSwatch
              key={color.slug}
              color={color}
              isSelected={selectedColor === color.slug}
              isAvailable={isColorAvailable(variants, color.slug)}
              onSelect={onColorChange}
            />
          ))}
        </div>
      </div>

      {/* ── Size selection (Req 7.2, 7.4, 7.5, 7.7) ─────────────────────── */}
      <div>
        <p className="font-sans text-sm font-medium text-brand-primary/70 mb-2 tracking-wide uppercase">
          Size
          {selectedSize && (
            <span className="ml-2 normal-case font-normal text-brand-primary">
              — {selectedSize}
            </span>
          )}
        </p>
        <div
          className="flex gap-2 flex-wrap"
          role="group"
          aria-label="Select size"
        >
          {sizes.map((size) => (
            <SizeButton
              key={size.name}
              size={size}
              isSelected={selectedSize === size.name}
              isAvailable={isSizeAvailable(variants, selectedColor, size.name)}
              onSelect={onSizeChange}
            />
          ))}
        </div>

        {/* "Please select a size" prompt (Req 7.7) */}
        {!selectedSize && (
          <p
            className="mt-2 font-sans text-xs text-brand-primary/50"
            role="status"
            aria-live="polite"
          >
            Please select a size
          </p>
        )}

        {/* Out of stock label for selected combination (Req 7.5) */}
        {selectedVariantOutOfStock && (
          <p
            className="mt-2 font-sans text-xs text-red-500 font-medium"
            role="status"
            aria-live="polite"
          >
            Out of Stock
          </p>
        )}
      </div>
    </div>
  );
}
