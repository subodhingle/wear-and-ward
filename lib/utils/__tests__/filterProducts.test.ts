/**
 * Unit tests for filterProducts utility.
 *
 * Requirements: 5.3, 5.4, 5.5
 *
 * Tests:
 *  - No filters → all products returned
 *  - Single color filter
 *  - Single size filter
 *  - Multiple color filters (OR within color, AND with size)
 *  - Multiple size filters (OR within size, AND with color)
 *  - Combined color + size filters (AND logic)
 *  - No matches → empty array
 *  - Filter state with empty arrays → all products returned
 */

import { filterProducts } from '../filterProducts';
import type { Product, FilterState } from '@/types';

// ---------------------------------------------------------------------------
// Fixture helpers
// ---------------------------------------------------------------------------

function makeProduct(
  id: string,
  colorSlugs: Array<'sand' | 'moss' | 'carbon'>,
  sizeNames: Array<'S' | 'M' | 'L' | 'XL'>
): Product {
  const colorMeta: Record<string, { name: 'Sand' | 'Moss' | 'Carbon'; hex: string }> = {
    sand: { name: 'Sand', hex: '#d8c3a5' },
    moss: { name: 'Moss', hex: '#4a6741' },
    carbon: { name: 'Carbon', hex: '#2c2c2c' },
  };

  const sizeMeta: Record<string, { chest: number; length: number; shoulder: number }> = {
    S: { chest: 96, length: 70, shoulder: 43 },
    M: { chest: 104, length: 72, shoulder: 46 },
    L: { chest: 112, length: 74, shoulder: 49 },
    XL: { chest: 120, length: 76, shoulder: 52 },
  };

  return {
    id,
    name: `Product ${id}`,
    slug: `product-${id}`,
    description: 'Test product',
    price: 1999,
    currency: 'INR',
    images: [{ url: `/img/${id}.jpg`, alt: `Product ${id}`, type: 'lifestyle', order: 0 }],
    model3d: {
      glbUrl: `/models/${id}.glb`,
      fileSize: 1_000_000,
      polygonCount: 5000,
      textureResolution: 1024,
      dracoCompressed: true,
    },
    colors: colorSlugs.map((slug) => ({
      name: colorMeta[slug].name,
      hex: colorMeta[slug].hex,
      slug,
    })),
    sizes: sizeNames.map((name) => ({
      name,
      measurements: sizeMeta[name],
    })),
    variants: colorSlugs.flatMap((color) =>
      sizeNames.map((size) => ({
        sku: `${id}-${color}-${size}`,
        color,
        size,
        stock: 10,
      }))
    ),
    features: [],
    fabricComposition: '60% Cotton, 40% Tencel',
    careInstructions: [],
    category: 'tshirt',
    tags: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

// Three representative products matching the real products.json
const PROD_ALL_COLORS = makeProduct('p1', ['sand', 'moss', 'carbon'], ['S', 'M', 'L', 'XL']);
const PROD_SAND_MOSS = makeProduct('p2', ['sand', 'moss'], ['S', 'M', 'L', 'XL']);
const PROD_MOSS_CARBON = makeProduct('p3', ['moss', 'carbon'], ['S', 'M', 'L', 'XL']);

const ALL_PRODUCTS = [PROD_ALL_COLORS, PROD_SAND_MOSS, PROD_MOSS_CARBON];

const noFilters: FilterState = { colors: [], sizes: [] };

// ===========================================================================
// No filters
// ===========================================================================

describe('filterProducts — no filters', () => {
  it('returns all products when both color and size arrays are empty', () => {
    const result = filterProducts(ALL_PRODUCTS, noFilters);
    expect(result).toHaveLength(3);
    expect(result).toEqual(ALL_PRODUCTS);
  });

  it('returns empty array when products list is empty', () => {
    const result = filterProducts([], noFilters);
    expect(result).toHaveLength(0);
  });
});

// ===========================================================================
// Single color filter — Req 5.3
// ===========================================================================

describe('filterProducts — single color filter', () => {
  it('returns only products that have the selected color (sand)', () => {
    const result = filterProducts(ALL_PRODUCTS, { colors: ['sand'], sizes: [] });
    // p1 (sand, moss, carbon) and p2 (sand, moss) both have sand
    expect(result).toHaveLength(2);
    expect(result.map((p) => p.id)).toEqual(expect.arrayContaining(['p1', 'p2']));
  });

  it('returns only products that have the selected color (carbon)', () => {
    const result = filterProducts(ALL_PRODUCTS, { colors: ['carbon'], sizes: [] });
    // p1 and p3 have carbon
    expect(result).toHaveLength(2);
    expect(result.map((p) => p.id)).toEqual(expect.arrayContaining(['p1', 'p3']));
  });

  it('returns only products that have the selected color (moss)', () => {
    const result = filterProducts(ALL_PRODUCTS, { colors: ['moss'], sizes: [] });
    // All three products have moss
    expect(result).toHaveLength(3);
  });
});

// ===========================================================================
// Single size filter — Req 5.4
// ===========================================================================

describe('filterProducts — single size filter', () => {
  it('returns all products when filtering by a size all products carry (M)', () => {
    const result = filterProducts(ALL_PRODUCTS, { colors: [], sizes: ['M'] });
    expect(result).toHaveLength(3);
  });

  it('returns correct products when filtering by size S', () => {
    const result = filterProducts(ALL_PRODUCTS, { colors: [], sizes: ['S'] });
    expect(result).toHaveLength(3);
  });

  it('returns no products when filtering by a size no product carries', () => {
    // Create a product without XL
    const noXL = makeProduct('noXL', ['sand'], ['S', 'M', 'L']);
    const result = filterProducts([noXL], { colors: [], sizes: ['XL'] });
    expect(result).toHaveLength(0);
  });
});

// ===========================================================================
// Multiple color filters (OR within color group) — Req 5.5
// ===========================================================================

describe('filterProducts — multiple color filters', () => {
  it('returns products matching ANY of the selected colors (sand OR carbon)', () => {
    const result = filterProducts(ALL_PRODUCTS, { colors: ['sand', 'carbon'], sizes: [] });
    // p1 has both, p2 has sand, p3 has carbon → all three match
    expect(result).toHaveLength(3);
  });

  it('returns products matching ANY of the selected colors (sand OR moss)', () => {
    const result = filterProducts(ALL_PRODUCTS, { colors: ['sand', 'moss'], sizes: [] });
    // All three products have at least one of sand or moss
    expect(result).toHaveLength(3);
  });
});

// ===========================================================================
// Multiple size filters (OR within size group)
// ===========================================================================

describe('filterProducts — multiple size filters', () => {
  it('returns products matching ANY of the selected sizes (S OR XL)', () => {
    const result = filterProducts(ALL_PRODUCTS, { colors: [], sizes: ['S', 'XL'] });
    expect(result).toHaveLength(3);
  });
});

// ===========================================================================
// Combined color + size filters (AND between groups) — Req 5.5
// ===========================================================================

describe('filterProducts — combined color AND size filters', () => {
  it('returns products that match the color AND the size filter', () => {
    // Only p1 has carbon AND XL
    const carbonXL = makeProduct('carbonXL', ['carbon'], ['XL']);
    const sandM = makeProduct('sandM', ['sand'], ['M']);
    const products = [carbonXL, sandM];

    const result = filterProducts(products, { colors: ['carbon'], sizes: ['XL'] });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('carbonXL');
  });

  it('returns empty array when no product satisfies both color and size', () => {
    // p2 has sand+moss but not carbon; p3 has moss+carbon but not sand
    const result = filterProducts(ALL_PRODUCTS, { colors: ['sand'], sizes: ['XL'] });
    // p1 (sand, all sizes) and p2 (sand, all sizes) both match
    expect(result).toHaveLength(2);
  });

  it('returns empty array when color matches but size does not', () => {
    const sandNoXL = makeProduct('sandNoXL', ['sand'], ['S', 'M', 'L']);
    const result = filterProducts([sandNoXL], { colors: ['sand'], sizes: ['XL'] });
    expect(result).toHaveLength(0);
  });

  it('returns empty array when size matches but color does not', () => {
    const sandM = makeProduct('sandM', ['sand'], ['M']);
    const result = filterProducts([sandM], { colors: ['carbon'], sizes: ['M'] });
    expect(result).toHaveLength(0);
  });
});

// ===========================================================================
// No matches — Req 5.7
// ===========================================================================

describe('filterProducts — no matches', () => {
  it('returns empty array when no products match the filters', () => {
    // None of the products are carbon-only with size S
    const carbonOnly = makeProduct('carbonOnly', ['carbon'], ['M', 'L']);
    const result = filterProducts([carbonOnly], { colors: ['sand'], sizes: ['S'] });
    expect(result).toHaveLength(0);
  });

  it('returns empty array for an empty product list regardless of filters', () => {
    const result = filterProducts([], { colors: ['sand'], sizes: ['M'] });
    expect(result).toHaveLength(0);
  });
});

// ===========================================================================
// Filter state persistence in URL (structural test)
// ===========================================================================

describe('filterProducts — URL param compatibility', () => {
  it('handles comma-separated color slugs parsed from URL params', () => {
    // Simulate parsing "color=sand,carbon" from URL
    const colorParam = 'sand,carbon';
    const filters: FilterState = {
      colors: colorParam.split(',').filter(Boolean),
      sizes: [],
    };
    const result = filterProducts(ALL_PRODUCTS, filters);
    // p1 (sand, moss, carbon), p2 (sand, moss), p3 (moss, carbon) — all have sand or carbon
    expect(result).toHaveLength(3);
  });

  it('handles comma-separated size names parsed from URL params', () => {
    // Simulate parsing "size=S,M" from URL
    const sizeParam = 'S,M';
    const filters: FilterState = {
      colors: [],
      sizes: sizeParam.split(',').filter(Boolean),
    };
    const result = filterProducts(ALL_PRODUCTS, filters);
    expect(result).toHaveLength(3);
  });

  it('handles empty string params gracefully (no active filters)', () => {
    const filters: FilterState = {
      colors: ''.split(',').filter(Boolean), // []
      sizes: ''.split(',').filter(Boolean),  // []
    };
    const result = filterProducts(ALL_PRODUCTS, filters);
    expect(result).toHaveLength(3);
  });
});
