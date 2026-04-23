/**
 * Integration tests for the product detail page and its components.
 *
 * Requirements: 6.1, 6.9, 7.1–7.7, 8.1–8.5, 23.1–23.6
 *
 * Test environment: Node (no DOM). Tests validate:
 *  - Component source structure and contracts
 *  - Variant logic (stock checking, out-of-stock detection)
 *  - Cart store integration (add item, duplicate handling, out-of-stock guard)
 *  - Product data shape (images, variants, colors, sizes)
 *  - ProductViewer3D: 3D model loading, fallback, color variant support
 *  - ProductImageGallery: gallery structure, swipe/arrow support
 *  - VariantSelector: color/size selection, out-of-stock logic
 *  - AddToCartButton: validation, loading state, confirmation
 */

import * as fs from 'fs';
import * as path from 'path';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function readSrc(relativePath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relativePath), 'utf-8');
}

// ---------------------------------------------------------------------------
// Inline product data (mirrors public/data/products.json)
// ---------------------------------------------------------------------------

interface VariantConfig {
  sku: string;
  color: string;
  size: string;
  stock: number;
}

interface ProductData {
  id: string;
  name: string;
  slug: string;
  price: number;
  images: string[];
  model3d: string;
  colors: string[];
  sizes: string[];
  variants: VariantConfig[];
  features: string[];
}

// Load actual product data for assertions
// eslint-disable-next-line @typescript-eslint/no-var-requires
const productsJson = require('../../../public/data/products.json') as {
  products: ProductData[];
  colors: { name: string; slug: string; hex: string }[];
  sizes: { name: string; measurements: { chest: number; length: number; shoulder: number } }[];
};

// ---------------------------------------------------------------------------
// Variant logic helpers (mirrors VariantSelector internals)
// ---------------------------------------------------------------------------

function getStock(variants: VariantConfig[], color: string, size: string): number {
  const v = variants.find((x) => x.color === color && x.size === size);
  return v?.stock ?? 0;
}

function isColorAvailable(variants: VariantConfig[], color: string): boolean {
  return variants.some((v) => v.color === color && v.stock > 0);
}

function isSizeAvailable(
  variants: VariantConfig[],
  color: string | null,
  size: string
): boolean {
  if (!color) return true;
  return getStock(variants, color, size) > 0;
}

// ===========================================================================
// Product data integrity
// ===========================================================================

describe('Product data integrity', () => {
  it('has exactly 3 products', () => {
    expect(productsJson.products).toHaveLength(3);
  });

  it('each product has required fields', () => {
    for (const p of productsJson.products) {
      expect(typeof p.id).toBe('string');
      expect(p.id.length).toBeGreaterThan(0);
      expect(typeof p.name).toBe('string');
      expect(typeof p.slug).toBe('string');
      expect(typeof p.price).toBe('number');
      expect(p.price).toBeGreaterThan(0);
      expect(Array.isArray(p.images)).toBe(true);
      expect(p.images.length).toBeGreaterThanOrEqual(1);
      expect(typeof p.model3d).toBe('string');
      expect(p.model3d.endsWith('.glb')).toBe(true);
      expect(Array.isArray(p.colors)).toBe(true);
      expect(p.colors.length).toBeGreaterThanOrEqual(1);
      expect(Array.isArray(p.sizes)).toBe(true);
      expect(p.sizes.length).toBeGreaterThanOrEqual(1);
      expect(Array.isArray(p.variants)).toBe(true);
      expect(p.variants.length).toBeGreaterThan(0);
    }
  });

  /**
   * Req 23.6 — At least 3 lifestyle images per product.
   */
  it('each product has at least 3 images (Req 23.6)', () => {
    for (const p of productsJson.products) {
      expect(p.images.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('all color slugs are valid (sand | moss | carbon)', () => {
    const validSlugs = new Set(['sand', 'moss', 'carbon']);
    for (const p of productsJson.products) {
      for (const slug of p.colors) {
        expect(validSlugs.has(slug)).toBe(true);
      }
    }
  });

  it('all size names are valid (S | M | L | XL)', () => {
    const validSizes = new Set(['S', 'M', 'L', 'XL']);
    for (const p of productsJson.products) {
      for (const size of p.sizes) {
        expect(validSizes.has(size)).toBe(true);
      }
    }
  });

  it('each variant references a valid color and size for its product', () => {
    for (const p of productsJson.products) {
      for (const v of p.variants) {
        expect(p.colors).toContain(v.color);
        expect(p.sizes).toContain(v.size);
        expect(typeof v.stock).toBe('number');
        expect(v.stock).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it('prod-001 has Sand XL out of stock', () => {
    const p = productsJson.products.find((x) => x.id === 'prod-001')!;
    expect(getStock(p.variants, 'sand', 'XL')).toBe(0);
  });

  it('prod-001 has Moss L out of stock', () => {
    const p = productsJson.products.find((x) => x.id === 'prod-001')!;
    expect(getStock(p.variants, 'moss', 'L')).toBe(0);
  });
});

// ===========================================================================
// Variant logic (mirrors VariantSelector helpers)
// ===========================================================================

describe('Variant availability logic', () => {
  const prod001 = productsJson.products.find((x) => x.id === 'prod-001')!;

  /**
   * Req 7.5 — Out-of-stock variants must be disabled.
   */
  it('getStock returns 0 for out-of-stock variant', () => {
    expect(getStock(prod001.variants, 'sand', 'XL')).toBe(0);
  });

  it('getStock returns positive for in-stock variant', () => {
    expect(getStock(prod001.variants, 'sand', 'S')).toBeGreaterThan(0);
  });

  it('isColorAvailable returns true when at least one size is in stock', () => {
    // Sand has S, M, L in stock (XL is 0)
    expect(isColorAvailable(prod001.variants, 'sand')).toBe(true);
  });

  it('isSizeAvailable returns false for out-of-stock color+size', () => {
    expect(isSizeAvailable(prod001.variants, 'sand', 'XL')).toBe(false);
  });

  it('isSizeAvailable returns true when no color selected', () => {
    // Without a color selection, all sizes should appear available
    expect(isSizeAvailable(prod001.variants, null, 'XL')).toBe(true);
  });

  it('isSizeAvailable returns true for in-stock color+size', () => {
    expect(isSizeAvailable(prod001.variants, 'sand', 'M')).toBe(true);
  });

  it('all variants for a product have unique SKUs', () => {
    for (const p of productsJson.products) {
      const skus = p.variants.map((v) => v.sku);
      const uniqueSkus = new Set(skus);
      expect(uniqueSkus.size).toBe(skus.length);
    }
  });
});

// ===========================================================================
// ProductViewer3D component source (Req 6.1–6.9)
// ===========================================================================

describe('ProductViewer3D component source', () => {
  const src = readSrc('components/3d/ProductViewer3D.tsx');

  /**
   * Req 6.1 — Must display a 3D model using React Three Fiber.
   */
  it('uses React Three Fiber Canvas (Req 6.1)', () => {
    expect(src).toContain('@react-three/fiber');
    expect(src).toContain('<Canvas');
  });

  /**
   * Req 6.2 — Drag to rotate (360° horizontal, 90° vertical).
   */
  it('uses OrbitControls for drag-to-rotate (Req 6.2)', () => {
    expect(src).toContain('OrbitControls');
    expect(src).toContain('maxPolarAngle');
  });

  /**
   * Req 6.3 — Pinch/scroll to zoom (50%–200%).
   */
  it('configures zoom limits via minDistance/maxDistance (Req 6.3)', () => {
    expect(src).toContain('minDistance');
    expect(src).toContain('maxDistance');
    expect(src).toContain('enableZoom');
  });

  /**
   * Req 6.4 — HDR lighting for realistic fabric texture.
   */
  it('uses HDR Environment lighting (Req 6.4)', () => {
    expect(src).toContain('Environment');
    expect(src).toContain('preset="studio"');
  });

  /**
   * Req 6.5 — Idle rotation at 5°/second.
   */
  it('implements idle rotation animation (Req 6.5)', () => {
    expect(src).toContain('useFrame');
    expect(src).toContain('isInteracting');
    expect(src).toContain('5 * Math.PI / 180');
  });

  /**
   * Req 6.6 — Updates material color on variant change within 500ms.
   */
  it('updates material color when colorVariant changes (Req 6.6)', () => {
    expect(src).toContain('colorVariant');
    expect(src).toContain('COLOR_HEX');
    expect(src).toContain('material.color.set');
  });

  /**
   * Req 6.8 — Mobile: reduced polygon / DPR optimization.
   */
  it('detects mobile and reduces DPR (Req 6.8)', () => {
    expect(src).toContain('isMobile');
    expect(src).toContain('768');
    expect(src).toContain('optimizationSettings.pixelRatio');
  });

  /**
   * Req 6.9 — Fallback image on load failure.
   */
  it('shows fallback image on load failure (Req 6.9)', () => {
    expect(src).toContain('hasError');
    expect(src).toContain('fallbackImage');
    expect(src).toContain('Try Again');
  });

  it('uses loading progress indicator (Req 6.1)', () => {
    expect(src).toContain('useProgress');
    expect(src).toContain('progress');
  });

  it('is a client component', () => {
    expect(src).toContain("'use client'");
  });
});

// ===========================================================================
// ProductImageGallery component source (Req 23.1–23.6)
// ===========================================================================

describe('ProductImageGallery component source', () => {
  const src = readSrc('components/product/ProductImageGallery.tsx');

  /**
   * Req 23.1 — Displays lifestyle images on product detail page.
   */
  it('renders a main image area (Req 23.1)', () => {
    expect(src).toContain('activeIndex');
    expect(src).toContain('activeImage');
  });

  /**
   * Req 23.2 — Thumbnail strip below main viewer.
   */
  it('renders a thumbnail strip (Req 23.2)', () => {
    expect(src).toContain('role="tablist"');
    expect(src).toContain('role="tab"');
  });

  /**
   * Req 23.3 — Clicking thumbnail changes main image.
   */
  it('clicking thumbnail updates activeIndex (Req 23.3)', () => {
    expect(src).toContain('setActiveIndex');
    expect(src).toContain('onClick');
  });

  /**
   * Req 23.4 — Swipe gestures for mobile navigation.
   */
  it('implements touch swipe gestures (Req 23.4)', () => {
    expect(src).toContain('onTouchStart');
    expect(src).toContain('onTouchEnd');
    expect(src).toContain('SWIPE_THRESHOLD');
  });

  /**
   * Req 23.5 — Navigation arrows on desktop.
   */
  it('renders desktop navigation arrows (Req 23.5)', () => {
    expect(src).toContain('aria-label="Previous image"');
    expect(src).toContain('aria-label="Next image"');
    expect(src).toContain('hidden md:flex');
  });

  it('handles keyboard navigation (ArrowLeft / ArrowRight)', () => {
    expect(src).toContain('ArrowLeft');
    expect(src).toContain('ArrowRight');
    expect(src).toContain('onKeyDown');
  });

  it('handles empty images array gracefully', () => {
    expect(src).toContain('images.length === 0');
  });

  it('is a client component', () => {
    expect(src).toContain("'use client'");
  });
});

// ===========================================================================
// VariantSelector component source (Req 7.1–7.7)
// ===========================================================================

describe('VariantSelector component source', () => {
  const src = readSrc('components/product/VariantSelector.tsx');

  /**
   * Req 7.1 — Color swatches for all available colors.
   */
  it('renders color swatches (Req 7.1)', () => {
    expect(src).toContain('ColorSwatch');
    expect(src).toContain('color.slug');
    expect(src).toContain('backgroundColor: color.hex');
  });

  /**
   * Req 7.2 — Size buttons for all available sizes.
   */
  it('renders size buttons (Req 7.2)', () => {
    expect(src).toContain('SizeButton');
    expect(src).toContain('size.name');
  });

  /**
   * Req 7.3 — Highlights selected color and updates viewer.
   */
  it('highlights selected color via aria-pressed and ring styles (Req 7.3)', () => {
    expect(src).toContain('aria-pressed={isSelected}');
    expect(src).toContain('ring-brand-primary');
  });

  /**
   * Req 7.4 — Highlights selected size.
   */
  it('highlights selected size button (Req 7.4)', () => {
    expect(src).toContain('bg-brand-primary text-brand-secondary border-brand-primary');
  });

  /**
   * Req 7.5 — Disables out-of-stock variants.
   */
  it('disables out-of-stock size buttons (Req 7.5)', () => {
    expect(src).toContain('disabled={!isAvailable}');
    expect(src).toContain('isColorAvailable');
    expect(src).toContain('isSizeAvailable');
  });

  /**
   * Req 7.5 — Shows "Out of Stock" label.
   */
  it('displays "Out of Stock" label for selected out-of-stock variant (Req 7.5)', () => {
    expect(src).toContain('Out of Stock');
  });

  /**
   * Req 7.6 — Displays selected variant price.
   */
  it('displays formatted price (Req 7.6)', () => {
    expect(src).toContain('formattedPrice');
    expect(src).toContain('Intl.NumberFormat');
    expect(src).toContain('INR');
  });

  /**
   * Req 7.7 — "Please select a size" prompt when no size selected.
   */
  it('shows "Please select a size" prompt (Req 7.7)', () => {
    expect(src).toContain('Please select a size');
  });

  it('is a client component', () => {
    expect(src).toContain("'use client'");
  });
});

// ===========================================================================
// AddToCartButton component source (Req 8.1–8.5)
// ===========================================================================

describe('AddToCartButton component source', () => {
  const src = readSrc('components/product/AddToCartButton.tsx');

  /**
   * Req 8.1 — Adds product to cart when valid variant selected.
   */
  it('calls addItem from useCartStore (Req 8.1)', () => {
    expect(src).toContain('useCartStore');
    expect(src).toContain('addItem');
  });

  /**
   * Req 8.2 — Confirmation animation with checkmark for 1 second.
   */
  it('shows success state with checkmark for 1 second (Req 8.2)', () => {
    expect(src).toContain("'success'");
    expect(src).toContain('CheckIcon');
    expect(src).toContain('1000');
  });

  /**
   * Req 8.3 — Cart count updates via store (handled by useCartStore).
   */
  it('uses useCartStore which persists to localStorage (Req 8.3)', () => {
    expect(src).toContain('useCartStore');
  });

  /**
   * Req 8.4 — Error message when no size selected.
   */
  it('shows "Please select a size" validation error (Req 8.4)', () => {
    expect(src).toContain('Please select a size');
    expect(src).toContain('validationError');
    expect(src).toContain('role="alert"');
  });

  /**
   * Req 8.5 — Disabled for out-of-stock variants.
   */
  it('disables button for out-of-stock variants (Req 8.5)', () => {
    expect(src).toContain('isOutOfStock');
    expect(src).toContain('Out of Stock');
    expect(src).toContain('disabled={isDisabled}');
  });

  it('shows loading state during add operation', () => {
    expect(src).toContain("'loading'");
    expect(src).toContain('Spinner');
    expect(src).toContain('aria-busy');
  });

  it('uses Framer Motion for animated state transitions', () => {
    expect(src).toContain('framer-motion');
    expect(src).toContain('AnimatePresence');
  });

  it('is a client component', () => {
    expect(src).toContain("'use client'");
  });
});

// ===========================================================================
// Product detail page source (Req 6.1, 6.9, 7.1–7.7, 8.1–8.5)
// ===========================================================================

describe('Product detail page source', () => {
  const src = readSrc('app/product/[id]/page.tsx');

  /**
   * Req 6.1 — 3D viewer must be present.
   */
  it('imports ProductViewer3D with dynamic import and ssr:false (Req 6.1)', () => {
    expect(src).toContain('ProductViewer3D');
    expect(src).toContain('dynamic');
    expect(src).toContain('ssr: false');
  });

  /**
   * Req 6.9 — Fallback image passed to viewer.
   */
  it('passes fallbackImage to ProductViewer3D (Req 6.9)', () => {
    expect(src).toContain('fallbackImage');
  });

  /**
   * Req 7.1–7.7 — VariantSelector integrated.
   */
  it('integrates VariantSelector component (Req 7.1–7.7)', () => {
    expect(src).toContain('VariantSelector');
    expect(src).toContain('onColorChange');
    expect(src).toContain('onSizeChange');
  });

  /**
   * Req 8.1–8.5 — AddToCartButton integrated.
   */
  it('integrates AddToCartButton component (Req 8.1–8.5)', () => {
    expect(src).toContain('AddToCartButton');
    expect(src).toContain('selectedColor');
    expect(src).toContain('selectedSize');
  });

  /**
   * Req 23.1–23.6 — ProductImageGallery integrated.
   */
  it('integrates ProductImageGallery component (Req 23.1–23.6)', () => {
    expect(src).toContain('ProductImageGallery');
    expect(src).toContain('product.images');
  });

  it('uses useProductStore for variant selection state', () => {
    expect(src).toContain('useProductStore');
    expect(src).toContain('setSelectedColor');
    expect(src).toContain('setSelectedSize');
  });

  it('resets selection on unmount', () => {
    expect(src).toContain('resetSelection');
  });

  it('shows loading skeleton while fetching products', () => {
    expect(src).toContain('ProductDetailSkeleton');
    expect(src).toContain('isLoading');
  });

  it('shows 404 state when product not found', () => {
    expect(src).toContain('ProductNotFound');
  });

  it('renders breadcrumb navigation', () => {
    expect(src).toContain('aria-label="Breadcrumb"');
    expect(src).toContain('/collection');
  });

  it('is a client component', () => {
    expect(src).toContain("'use client'");
  });
});

// ===========================================================================
// Cart store integration (Req 8.1, 8.3, 8.7)
// ===========================================================================

describe('Cart store integration', () => {
  const src = readSrc('stores/useCartStore.ts');

  /**
   * Req 8.1 — addItem action must exist.
   */
  it('exports addItem action (Req 8.1)', () => {
    expect(src).toContain('addItem');
  });

  /**
   * Req 8.7 — Duplicate item increments quantity.
   */
  it('increments quantity for duplicate items (Req 8.7)', () => {
    expect(src).toContain('quantity + 1');
    expect(src).toContain('getItem');
  });

  /**
   * Req 8.6 — Persists cart to localStorage.
   */
  it('persists cart to localStorage (Req 8.6)', () => {
    expect(src).toContain('localStorage');
    expect(src).toContain('persist');
    expect(src).toContain('wear-ward-cart');
  });

  it('computes itemCount, subtotal, and total', () => {
    expect(src).toContain('itemCount');
    expect(src).toContain('subtotal');
    expect(src).toContain('total');
  });

  it('applies ₹100 flat shipping when cart is non-empty', () => {
    expect(src).toContain('100');
    expect(src).toContain('shipping');
  });
});
