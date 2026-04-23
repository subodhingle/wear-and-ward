'use client';

/**
 * FilterBar — Product filtering by color and size with multi-select AND logic.
 *
 * Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7
 *
 * - Color filter options: Sand, Moss, Carbon
 * - Size filter options: S, M, L, XL
 * - Multi-select with AND logic
 * - Displays matching product count
 * - "Clear Filters" button
 */

import { motion } from 'framer-motion';
import type { FilterState } from '@/types';

interface FilterBarProps {
  selectedFilters: FilterState;
  productCount: number;
  onFilterChange: (filters: FilterState) => void;
}

const COLORS = [
  { name: 'Sand', slug: 'sand', hex: '#d8c3a5' },
  { name: 'Moss', slug: 'moss', hex: '#4a6741' },
  { name: 'Carbon', slug: 'carbon', hex: '#2c2c2c' },
] as const;

const SIZES = ['S', 'M', 'L', 'XL'] as const;

export default function FilterBar({ selectedFilters, productCount, onFilterChange }: FilterBarProps) {
  const hasActiveFilters =
    selectedFilters.colors.length > 0 || selectedFilters.sizes.length > 0;

  // Toggle a color filter
  const toggleColor = (slug: string) => {
    const colors = selectedFilters.colors.includes(slug)
      ? selectedFilters.colors.filter((c) => c !== slug)
      : [...selectedFilters.colors, slug];
    onFilterChange({ ...selectedFilters, colors });
  };

  // Toggle a size filter
  const toggleSize = (size: string) => {
    const sizes = selectedFilters.sizes.includes(size)
      ? selectedFilters.sizes.filter((s) => s !== size)
      : [...selectedFilters.sizes, size];
    onFilterChange({ ...selectedFilters, sizes });
  };

  const clearFilters = () => {
    onFilterChange({ colors: [], sizes: [] });
  };

  return (
    <div
      className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 py-4 border-b border-brand-primary/10"
      role="group"
      aria-label="Product filters"
    >
      {/* Color filters — Req 5.1 */}
      <div className="flex items-center gap-3 flex-wrap">
        <span className="font-sans text-xs font-medium text-brand-primary/60 uppercase tracking-widest flex-shrink-0">
          Color
        </span>
        <div className="flex items-center gap-2" role="group" aria-label="Filter by color">
          {COLORS.map((color) => {
            const isActive = selectedFilters.colors.includes(color.slug);
            return (
              <button
                key={color.slug}
                type="button"
                onClick={() => toggleColor(color.slug)}
                className={[
                  'relative flex items-center gap-1.5 px-3 py-1.5 rounded-sm border text-xs font-sans font-medium transition-all duration-200 min-h-[44px]',
                  isActive
                    ? 'border-brand-primary bg-brand-primary text-brand-secondary'
                    : 'border-brand-primary/20 bg-white text-brand-primary hover:border-brand-primary/60',
                ].join(' ')}
                aria-pressed={isActive}
                aria-label={`Filter by ${color.name} color`}
              >
                {/* Color dot */}
                <span
                  className="w-3 h-3 rounded-full border border-black/10 flex-shrink-0"
                  style={{ backgroundColor: color.hex }}
                  aria-hidden="true"
                />
                {color.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Divider */}
      <div className="hidden sm:block w-px h-6 bg-brand-primary/15 flex-shrink-0" aria-hidden="true" />

      {/* Size filters — Req 5.2 */}
      <div className="flex items-center gap-3 flex-wrap">
        <span className="font-sans text-xs font-medium text-brand-primary/60 uppercase tracking-widest flex-shrink-0">
          Size
        </span>
        <div className="flex items-center gap-2" role="group" aria-label="Filter by size">
          {SIZES.map((size) => {
            const isActive = selectedFilters.sizes.includes(size);
            return (
              <button
                key={size}
                type="button"
                onClick={() => toggleSize(size)}
                className={[
                  'w-10 h-10 rounded-sm border text-xs font-sans font-medium transition-all duration-200 flex items-center justify-center min-h-[44px] min-w-[44px]',
                  isActive
                    ? 'border-brand-primary bg-brand-primary text-brand-secondary'
                    : 'border-brand-primary/20 bg-white text-brand-primary hover:border-brand-primary/60',
                ].join(' ')}
                aria-pressed={isActive}
                aria-label={`Filter by size ${size}`}
              >
                {size}
              </button>
            );
          })}
        </div>
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Product count — Req 5.6 */}
      <div className="flex items-center gap-4 flex-shrink-0">
        <p className="font-sans text-sm text-brand-primary/60" aria-live="polite" aria-atomic="true">
          {productCount} {productCount === 1 ? 'product' : 'products'}
        </p>

        {/* Clear filters — shown only when filters are active */}
        {hasActiveFilters && (
          <motion.button
            type="button"
            onClick={clearFilters}
            className="font-sans text-xs font-medium text-brand-primary underline underline-offset-2 hover:opacity-70 transition-opacity min-h-[44px] px-1"
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 8 }}
            transition={{ duration: 0.2 }}
            aria-label="Clear all filters"
          >
            Clear Filters
          </motion.button>
        )}
      </div>
    </div>
  );
}
