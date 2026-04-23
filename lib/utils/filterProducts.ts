/**
 * filterProducts — Pure utility for filtering products by color and size.
 *
 * Requirements: 5.3, 5.4, 5.5
 *
 * Uses AND logic: a product must match ALL selected filters to be included.
 * - If no colors are selected, all colors pass.
 * - If no sizes are selected, all sizes pass.
 * - When both color and size filters are active, a product must satisfy both.
 */

import type { Product, FilterState } from '@/types';

/**
 * Returns the subset of `products` that match all active filters.
 *
 * Color match: product has at least one color whose slug is in the selected colors.
 * Size match: product has at least one size whose name is in the selected sizes.
 */
export function filterProducts(products: Product[], filters: FilterState): Product[] {
  const { colors, sizes } = filters;

  return products.filter((product) => {
    // No color filter active → all products pass the color check
    const colorMatch =
      colors.length === 0 ||
      colors.some((slug) => product.colors.some((c) => c.slug === slug));

    // No size filter active → all products pass the size check
    const sizeMatch =
      sizes.length === 0 ||
      sizes.some((name) => product.sizes.some((s) => s.name === name));

    return colorMatch && sizeMatch;
  });
}
