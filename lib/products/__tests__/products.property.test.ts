/**
 * Property-based tests for product data loading and parsing.
 *
 * Validates: Requirements 32.5
 */

import * as fc from 'fast-check';
import { loadProducts, parseProducts, loadProductConfig } from '../index';
import type { ProductConfig } from '../../../types';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Primitive fields that must survive a JSON round-trip unchanged. */
const PRIMITIVE_FIELDS = ['id', 'name', 'price', 'currency', 'slug'] as const;

// ---------------------------------------------------------------------------
// loadProducts — integration tests against the actual JSON file
// ---------------------------------------------------------------------------

describe('loadProducts', () => {
  it('returns an array of 3 products', async () => {
    const products = await loadProducts();
    expect(Array.isArray(products)).toBe(true);
    expect(products).toHaveLength(3);
  });

  it('each product has all required fields', async () => {
    const products = await loadProducts();
    for (const product of products) {
      expect(product.id).toBeTruthy();
      expect(product.name).toBeTruthy();
      expect(typeof product.price).toBe('number');
      expect(product.price).toBeGreaterThan(0);
      expect(Array.isArray(product.colors)).toBe(true);
      expect(product.colors.length).toBeGreaterThan(0);
      expect(Array.isArray(product.sizes)).toBe(true);
      expect(product.sizes.length).toBeGreaterThan(0);
      expect(Array.isArray(product.images)).toBe(true);
      expect(product.images.length).toBeGreaterThan(0);
      expect(product.model3d).toBeTruthy();
      expect(product.model3d.glbUrl).toBeTruthy();
    }
  });
});

// ---------------------------------------------------------------------------
// parseProducts round-trip — property-based tests
// ---------------------------------------------------------------------------

describe('parseProducts round-trip', () => {
  /**
   * Property 1: Round-trip consistency
   * Validates: Requirements 32.5
   *
   * For every product produced by parseProducts, serialising to JSON and
   * parsing back must preserve all primitive fields (id, name, price,
   * currency, slug).
   */
  it('serializing and parsing a product preserves primitive fields', async () => {
    const products = await loadProducts();

    // Use fast-check to pick arbitrary products from the loaded list and
    // verify the round-trip property holds for each one.
    fc.assert(
      fc.property(
        fc.constantFrom(...products),
        (product) => {
          const serialised = JSON.stringify(product);
          const parsed = JSON.parse(serialised) as Record<string, unknown>;

          for (const field of PRIMITIVE_FIELDS) {
            expect(parsed[field]).toStrictEqual(product[field]);
          }
        }
      )
    );
  });

  /**
   * Property 2: Parsing consistency (determinism)
   * Validates: Requirements 32.5
   *
   * parseProducts called twice with the same config must return
   * structurally equivalent results.
   */
  it('parseProducts is deterministic (same input → same output)', async () => {
    const config = await loadProductConfig();

    const first = parseProducts(config);
    const second = parseProducts(config);

    // Serialise both runs and compare — this catches any non-determinism
    // (e.g. Date construction, random values, etc.)
    expect(JSON.stringify(first)).toBe(JSON.stringify(second));
  });
});

// ---------------------------------------------------------------------------
// loadProductConfig error handling
// ---------------------------------------------------------------------------

describe('loadProductConfig error handling', () => {
  /**
   * parseProducts should throw a descriptive error when a product
   * references a color slug that does not exist in config.colors.
   */
  it('parseProducts throws when config has invalid color reference', () => {
    const badConfig: ProductConfig = {
      products: [
        {
          id: 'test-001',
          name: 'Test Tee',
          slug: 'test-tee',
          description: 'A test product',
          price: 999,
          images: ['/images/test.jpg'],
          model3d: '/models/test.glb',
          colors: ['nonexistent-color'],
          sizes: ['S'],
          variants: [
            { sku: 'TEST-S', color: 'nonexistent-color', size: 'S', stock: 5 },
          ],
          features: ['Breathable'],
        },
      ],
      colors: [{ name: 'Sand', slug: 'sand', hex: '#d8c3a5' }],
      sizes: [
        { name: 'S', measurements: { chest: 96, length: 70, shoulder: 43 } },
      ],
    };

    expect(() => parseProducts(badConfig)).toThrow(
      /unknown color slug "nonexistent-color"/
    );
  });
});
