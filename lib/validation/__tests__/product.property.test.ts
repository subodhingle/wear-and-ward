/**
 * Property-Based Tests for Product schema validation
 *
 * Property 1: Round-trip consistency for Product serialization
 * Validates: Requirements 32.5
 *
 * FOR ALL valid Product objects, serializing to JSON then parsing then
 * serializing SHALL produce equivalent JSON output (round-trip property).
 */

import * as fc from 'fast-check';
import type {
  Product,
  ProductImage,
  Model3D,
  Color,
  Size,
  ProductVariant,
  Feature,
} from '../../../types';

// ---------------------------------------------------------------------------
// Arbitraries
// ---------------------------------------------------------------------------

const productImageArbitrary: fc.Arbitrary<ProductImage> = fc.record({
  url: fc.webUrl(),
  alt: fc.string({ minLength: 1, maxLength: 100 }),
  type: fc.constantFrom('lifestyle', 'detail', 'model') as fc.Arbitrary<
    'lifestyle' | 'detail' | 'model'
  >,
  order: fc.nat({ max: 100 }),
});

const model3dArbitrary: fc.Arbitrary<Model3D> = fc.record({
  glbUrl: fc.webUrl(),
  fileSize: fc.integer({ min: 1, max: 10_000_000 }),
  polygonCount: fc.integer({ min: 1, max: 100_000 }),
  textureResolution: fc.constantFrom(256, 512, 1024, 2048),
  dracoCompressed: fc.boolean(),
});

const colorArbitrary: fc.Arbitrary<Color> = fc.constantFrom(
  { name: 'Sand', hex: '#d8c3a5', slug: 'sand' },
  { name: 'Moss', hex: '#4a5e4a', slug: 'moss' },
  { name: 'Carbon', hex: '#1c1c1c', slug: 'carbon' }
) as fc.Arbitrary<Color>;

const sizeArbitrary: fc.Arbitrary<Size> = fc.record({
  name: fc.constantFrom('S', 'M', 'L', 'XL') as fc.Arbitrary<
    'S' | 'M' | 'L' | 'XL'
  >,
  measurements: fc.record({
    chest: fc.integer({ min: 80, max: 140 }),
    length: fc.integer({ min: 60, max: 90 }),
    shoulder: fc.integer({ min: 35, max: 60 }),
  }),
});

const productVariantArbitrary: fc.Arbitrary<ProductVariant> = fc.record({
  sku: fc.string({ minLength: 3, maxLength: 20 }),
  color: fc.constantFrom('sand', 'moss', 'carbon'),
  size: fc.constantFrom('S', 'M', 'L', 'XL'),
  stock: fc.nat({ max: 500 }),
  price: fc.option(fc.integer({ min: 100, max: 100_000 }), { nil: undefined }),
});

const featureArbitrary: fc.Arbitrary<Feature> = fc.record({
  icon: fc.string({ minLength: 1, maxLength: 50 }),
  title: fc.string({ minLength: 1, maxLength: 100 }),
  description: fc.string({ minLength: 1, maxLength: 500 }),
});

/**
 * Arbitrary for a valid Product object.
 * Dates are generated as Date instances (they serialize to ISO strings in JSON).
 */
const productArbitrary: fc.Arbitrary<Product> = fc.record({
  id: fc.string({ minLength: 1, maxLength: 50 }),
  name: fc.string({ minLength: 1, maxLength: 100 }),
  slug: fc.string({ minLength: 1, maxLength: 100 }),
  description: fc.string({ minLength: 1, maxLength: 1000 }),
  price: fc.integer({ min: 1, max: 1_000_000 }),
  currency: fc.constant('INR') as fc.Arbitrary<'INR'>,
  images: fc.array(productImageArbitrary, { minLength: 1, maxLength: 5 }),
  model3d: model3dArbitrary,
  colors: fc.array(colorArbitrary, { minLength: 1, maxLength: 3 }),
  sizes: fc.array(sizeArbitrary, { minLength: 1, maxLength: 4 }),
  variants: fc.array(productVariantArbitrary, { minLength: 1, maxLength: 12 }),
  features: fc.array(featureArbitrary, { minLength: 0, maxLength: 10 }),
  fabricComposition: fc.string({ minLength: 1, maxLength: 200 }),
  careInstructions: fc.array(
    fc.string({ minLength: 1, maxLength: 200 }),
    { minLength: 0, maxLength: 10 }
  ),
  category: fc.constantFrom('tshirt', 'hoodie', 'jacket') as fc.Arbitrary<
    'tshirt' | 'hoodie' | 'jacket'
  >,
  tags: fc.array(fc.string({ minLength: 1, maxLength: 50 }), {
    minLength: 0,
    maxLength: 10,
  }),
  createdAt: fc.date(),
  updatedAt: fc.date(),
});

// ---------------------------------------------------------------------------
// Property Tests
// ---------------------------------------------------------------------------

describe('Product schema — Property 1: Round-trip serialization consistency', () => {
  /**
   * Validates: Requirements 32.5
   *
   * FOR ALL valid Product objects:
   *   JSON.stringify(product) === JSON.stringify(JSON.parse(JSON.stringify(product)))
   *
   * Note: Date fields serialize to ISO strings in JSON. The round-trip compares
   * the serialized forms (strings), not the parsed objects, so Date → string
   * conversion is handled correctly by comparing the first and second serializations.
   */
  it('serializing → parsing → serializing a Product produces the same JSON string', () => {
    fc.assert(
      fc.property(productArbitrary, (product: Product) => {
        const firstSerialization = JSON.stringify(product);
        const parsed = JSON.parse(firstSerialization);
        const secondSerialization = JSON.stringify(parsed);

        return firstSerialization === secondSerialization;
      }),
      {
        numRuns: 100,
        verbose: true,
      }
    );
  });
});
