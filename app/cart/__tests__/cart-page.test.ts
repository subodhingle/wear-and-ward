/**
 * Unit tests for the shopping cart page and its components.
 *
 * Requirements: 9.1, 9.2, 9.3, 9.4, 9.6, 9.7, 9.8, 10.1
 *
 * Test environment: Node (no DOM). Tests validate:
 *  - Cart page source structure (empty state, item list, layout)
 *  - CartItem component source (image, name, color, size, quantity, price, line total,
 *    increment/decrement buttons, remove button, Framer Motion animation)
 *  - CartSummary component source (subtotal, shipping, total, checkout button)
 *  - Cart store operations (quantity updates, item removal, total calculations)
 *  - Empty cart state
 */

import * as fs from 'fs';
import * as path from 'path';

// ---------------------------------------------------------------------------
// Mock localStorage (node test environment has no browser APIs)
// ---------------------------------------------------------------------------
const localStorageStore = new Map<string, string>();

Object.defineProperty(global, 'localStorage', {
  value: {
    getItem: (key: string) => localStorageStore.get(key) ?? null,
    setItem: (key: string, value: string) => localStorageStore.set(key, value),
    removeItem: (key: string) => localStorageStore.delete(key),
    clear: () => localStorageStore.clear(),
    get length() {
      return localStorageStore.size;
    },
    key: (index: number) => Array.from(localStorageStore.keys())[index] ?? null,
  },
  writable: true,
});

// ---------------------------------------------------------------------------
// Imports (after localStorage mock)
// ---------------------------------------------------------------------------
import { useCartStore } from '@/stores/useCartStore';
import type { Product } from '@/types';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function readSrc(relativePath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relativePath), 'utf-8');
}

function makeProduct(overrides?: Partial<Product>): Product {
  return {
    id: 'prod-001',
    name: 'Classic Tee',
    slug: 'classic-tee',
    description: 'A great tee',
    price: 1999,
    currency: 'INR',
    images: [{ url: 'https://example.com/img.jpg', alt: 'Tee', type: 'lifestyle', order: 1 }],
    model3d: {
      glbUrl: 'https://example.com/model.glb',
      fileSize: 1000000,
      polygonCount: 5000,
      textureResolution: 1024,
      dracoCompressed: true,
    },
    colors: [{ name: 'Sand', hex: '#d8c3a5', slug: 'sand' }],
    sizes: [{ name: 'M', measurements: { chest: 104, length: 72, shoulder: 46 } }],
    variants: [{ sku: 'TEE-SAND-M', color: 'sand', size: 'M', stock: 10 }],
    features: [],
    fabricComposition: '60% Cotton',
    careInstructions: [],
    category: 'tshirt',
    tags: [],
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// Reset store state before each test
// ---------------------------------------------------------------------------
beforeEach(() => {
  useCartStore.setState({ items: [], itemCount: 0, subtotal: 0, total: 0 });
  localStorageStore.clear();
});

// ===========================================================================
// Cart page source structure (Req 9.1, 9.8)
// ===========================================================================

describe('Cart page source structure', () => {
  const src = readSrc('app/cart/page.tsx');

  /**
   * Req 9.1 — Cart page must display all cart items.
   */
  it('imports and renders CartItem component (Req 9.1)', () => {
    expect(src).toContain('CartItem');
    expect(src).toContain('@/components/cart/CartItem');
  });

  /**
   * Req 9.8 — Empty cart shows "Your cart is empty" message.
   */
  it('renders empty cart state with message (Req 9.8)', () => {
    expect(src).toContain('Your cart is empty');
    expect(src).toContain('EmptyCart');
  });

  /**
   * Req 9.8 — Empty cart links to collection page.
   */
  it('empty cart state links to /collection (Req 9.8)', () => {
    expect(src).toContain('/collection');
    expect(src).toContain('Browse Collection');
  });

  /**
   * Req 9.6 — Cart page includes CartSummary.
   */
  it('imports and renders CartSummary component (Req 9.6)', () => {
    expect(src).toContain('CartSummary');
    expect(src).toContain('@/components/cart/CartSummary');
  });

  it('uses useHydration to prevent SSR mismatch', () => {
    expect(src).toContain('useHydration');
    expect(src).toContain('isHydrated');
  });

  it('uses useCartStore for cart state', () => {
    expect(src).toContain('useCartStore');
    expect(src).toContain('items');
    expect(src).toContain('subtotal');
    expect(src).toContain('total');
  });

  it('uses AnimatePresence for animated item list', () => {
    expect(src).toContain('AnimatePresence');
    expect(src).toContain('framer-motion');
  });

  it('has a page heading "Your Cart"', () => {
    expect(src).toContain('Your Cart');
  });

  it('is a client component', () => {
    expect(src).toContain("'use client'");
  });

  it('has accessible main landmark with aria-label', () => {
    expect(src).toContain('aria-label="Shopping cart"');
  });
});

// ===========================================================================
// CartItem component source (Req 9.1, 9.2, 9.3, 9.4, 9.7)
// ===========================================================================

describe('CartItem component source', () => {
  const src = readSrc('components/cart/CartItem.tsx');

  /**
   * Req 9.1 — Must display item image, name, color, size, quantity, price, line total.
   */
  it('displays item image using Next.js Image (Req 9.1)', () => {
    expect(src).toContain('next/image');
    expect(src).toContain('item.image');
    expect(src).toContain('item.name');
  });

  it('displays item color and size (Req 9.1)', () => {
    expect(src).toContain('item.color');
    expect(src).toContain('item.size');
  });

  it('displays item price (Req 9.1)', () => {
    expect(src).toContain('item.price');
    expect(src).toContain('formatPrice');
  });

  it('displays line total (quantity × price) via item.subtotal (Req 9.1)', () => {
    expect(src).toContain('item.subtotal');
  });

  it('displays item quantity (Req 9.1)', () => {
    expect(src).toContain('item.quantity');
  });

  /**
   * Req 9.2 — Quantity increment button.
   */
  it('has increment quantity button (Req 9.2)', () => {
    expect(src).toContain('handleIncrement');
    expect(src).toContain('Increase quantity');
    expect(src).toContain('PlusIcon');
  });

  /**
   * Req 9.3 — Quantity decrement button.
   */
  it('has decrement quantity button (Req 9.3)', () => {
    expect(src).toContain('handleDecrement');
    expect(src).toContain('Decrease quantity');
    expect(src).toContain('MinusIcon');
  });

  /**
   * Req 9.4 — Remove button.
   */
  it('has remove button that calls removeItem (Req 9.4)', () => {
    expect(src).toContain('handleRemove');
    expect(src).toContain('removeItem');
    expect(src).toContain('Remove');
    expect(src).toContain('TrashIcon');
  });

  /**
   * Req 9.7 — Optimistic UI updates via Zustand.
   */
  it('uses useCartStore for optimistic updates (Req 9.7)', () => {
    expect(src).toContain('useCartStore');
    expect(src).toContain('updateQuantity');
  });

  /**
   * Req 9.7 — Animated item removal using Framer Motion.
   * CartItem uses motion.div with exit prop; AnimatePresence wraps items in the page.
   */
  it('uses Framer Motion motion.div with exit animation for removal (Req 9.7)', () => {
    expect(src).toContain('framer-motion');
    expect(src).toContain('motion.div');
    expect(src).toContain('exit');
  });

  it('is a client component', () => {
    expect(src).toContain("'use client'");
  });

  it('has accessible aria-label for the item', () => {
    expect(src).toContain('aria-label');
  });
});

// ===========================================================================
// CartSummary component source (Req 9.6, 10.1)
// ===========================================================================

describe('CartSummary component source', () => {
  const src = readSrc('components/cart/CartSummary.tsx');

  /**
   * Req 9.6 — Displays subtotal, shipping, and total.
   */
  it('displays subtotal (Req 9.6)', () => {
    expect(src).toContain('subtotal');
    expect(src).toContain('Subtotal');
  });

  it('displays ₹100 flat shipping cost (Req 9.6)', () => {
    expect(src).toContain('SHIPPING_COST');
    expect(src).toContain('100');
    expect(src).toContain('Shipping');
  });

  it('displays total price (Req 9.6)', () => {
    expect(src).toContain('total');
    expect(src).toContain('Total');
  });

  it('formats prices using Intl.NumberFormat with INR currency', () => {
    expect(src).toContain('Intl.NumberFormat');
    expect(src).toContain('INR');
    expect(src).toContain('formatPrice');
  });

  /**
   * Req 10.1 — "Proceed to Checkout" button navigates to /checkout.
   */
  it('has "Proceed to Checkout" link to /checkout (Req 10.1)', () => {
    expect(src).toContain('Proceed to Checkout');
    expect(src).toContain('/checkout');
    expect(src).toContain('next/link');
  });

  it('is a client component', () => {
    expect(src).toContain("'use client'");
  });

  it('has accessible aria-label for the summary section', () => {
    expect(src).toContain('aria-label');
    expect(src).toContain('Order summary');
  });
});

// ===========================================================================
// Cart store — quantity updates (Req 9.2, 9.3)
// ===========================================================================

describe('Cart store quantity updates', () => {
  it('increments quantity when updateQuantity is called with a higher value (Req 9.2)', () => {
    const product = makeProduct();
    useCartStore.getState().addItem(product, { color: 'sand', size: 'M' });

    const itemId = useCartStore.getState().items[0].id;
    useCartStore.getState().updateQuantity(itemId, 3);

    const item = useCartStore.getState().items[0];
    expect(item.quantity).toBe(3);
    expect(item.subtotal).toBe(product.price * 3);
  });

  it('decrements quantity when updateQuantity is called with a lower value (Req 9.3)', () => {
    const product = makeProduct();
    useCartStore.getState().addItem(product, { color: 'sand', size: 'M' });
    const itemId = useCartStore.getState().items[0].id;
    useCartStore.getState().updateQuantity(itemId, 3);

    useCartStore.getState().updateQuantity(itemId, 2);

    const item = useCartStore.getState().items[0];
    expect(item.quantity).toBe(2);
    expect(item.subtotal).toBe(product.price * 2);
  });

  it('removes item when quantity is decremented to 0 (Req 9.3)', () => {
    const product = makeProduct();
    useCartStore.getState().addItem(product, { color: 'sand', size: 'M' });
    const itemId = useCartStore.getState().items[0].id;

    useCartStore.getState().updateQuantity(itemId, 0);

    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it('recalculates subtotal after quantity update', () => {
    const product = makeProduct({ price: 1999 });
    useCartStore.getState().addItem(product, { color: 'sand', size: 'M' });
    const itemId = useCartStore.getState().items[0].id;

    useCartStore.getState().updateQuantity(itemId, 4);

    expect(useCartStore.getState().subtotal).toBe(1999 * 4);
  });
});

// ===========================================================================
// Cart store — item removal (Req 9.4)
// ===========================================================================

describe('Cart store item removal', () => {
  it('removes item by id (Req 9.4)', () => {
    const product = makeProduct();
    useCartStore.getState().addItem(product, { color: 'sand', size: 'M' });

    const itemId = useCartStore.getState().items[0].id;
    useCartStore.getState().removeItem(itemId);

    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it('updates itemCount after removal (Req 9.4)', () => {
    const p1 = makeProduct({ id: 'prod-001' });
    const p2 = makeProduct({ id: 'prod-002' });

    useCartStore.getState().addItem(p1, { color: 'sand', size: 'M' });
    useCartStore.getState().addItem(p2, { color: 'sand', size: 'M' });

    const firstId = useCartStore.getState().items[0].id;
    useCartStore.getState().removeItem(firstId);

    expect(useCartStore.getState().itemCount).toBe(1);
  });

  it('updates subtotal after removal', () => {
    const p1 = makeProduct({ id: 'prod-001', price: 1999 });
    const p2 = makeProduct({ id: 'prod-002', price: 2999 });

    useCartStore.getState().addItem(p1, { color: 'sand', size: 'M' });
    useCartStore.getState().addItem(p2, { color: 'sand', size: 'M' });

    const firstId = useCartStore.getState().items[0].id;
    useCartStore.getState().removeItem(firstId);

    // Only p2 remains
    expect(useCartStore.getState().subtotal).toBe(2999);
  });
});

// ===========================================================================
// Cart store — total calculations (Req 9.6)
// ===========================================================================

describe('Cart store total calculations', () => {
  it('total = subtotal + ₹100 shipping when cart is non-empty (Req 9.6)', () => {
    const product = makeProduct({ price: 1999 });
    useCartStore.getState().addItem(product, { color: 'sand', size: 'M' });

    const { subtotal, total } = useCartStore.getState();
    expect(total).toBe(subtotal + 100);
  });

  it('total = 0 when cart is empty (no shipping charge) (Req 9.6)', () => {
    expect(useCartStore.getState().total).toBe(0);
  });

  it('subtotal equals sum of all item subtotals (Req 9.6)', () => {
    const p1 = makeProduct({ id: 'prod-001', price: 1999 });
    const p2 = makeProduct({ id: 'prod-002', price: 2999 });

    useCartStore.getState().addItem(p1, { color: 'sand', size: 'M' });
    useCartStore.getState().addItem(p2, { color: 'sand', size: 'M' });

    expect(useCartStore.getState().subtotal).toBe(1999 + 2999);
  });

  it('total updates correctly after adding multiple items', () => {
    const p1 = makeProduct({ id: 'prod-001', price: 1999 });
    const p2 = makeProduct({ id: 'prod-002', price: 2999 });

    useCartStore.getState().addItem(p1, { color: 'sand', size: 'M' });
    useCartStore.getState().addItem(p2, { color: 'sand', size: 'M' });

    const expectedSubtotal = 1999 + 2999;
    const expectedTotal = expectedSubtotal + 100;

    expect(useCartStore.getState().total).toBe(expectedTotal);
  });

  it('total returns to 0 after clearing cart', () => {
    const product = makeProduct({ price: 1999 });
    useCartStore.getState().addItem(product, { color: 'sand', size: 'M' });

    useCartStore.getState().clearCart();

    expect(useCartStore.getState().total).toBe(0);
    expect(useCartStore.getState().subtotal).toBe(0);
  });
});

// ===========================================================================
// Empty cart state (Req 9.8)
// ===========================================================================

describe('Empty cart state', () => {
  it('cart starts empty with zero items', () => {
    expect(useCartStore.getState().items).toHaveLength(0);
    expect(useCartStore.getState().itemCount).toBe(0);
  });

  it('cart is empty after clearCart', () => {
    const product = makeProduct();
    useCartStore.getState().addItem(product, { color: 'sand', size: 'M' });
    useCartStore.getState().clearCart();

    expect(useCartStore.getState().items).toHaveLength(0);
    expect(useCartStore.getState().itemCount).toBe(0);
  });

  it('cart page source shows empty state when items array is empty (Req 9.8)', () => {
    const src = readSrc('app/cart/page.tsx');
    expect(src).toContain('items.length === 0');
    expect(src).toContain('EmptyCart');
  });

  it('empty cart state has link to collection page (Req 9.8)', () => {
    const src = readSrc('app/cart/page.tsx');
    expect(src).toContain('/collection');
  });
});

// ===========================================================================
// CartItem — AnimatePresence import check (Req 9.7)
// ===========================================================================

describe('CartItem animation (Req 9.7)', () => {
  it('CartItem uses motion.div with exit animation for removal', () => {
    const src = readSrc('components/cart/CartItem.tsx');
    expect(src).toContain('motion.div');
    expect(src).toContain('exit');
    expect(src).toContain('opacity: 0');
  });

  it('cart page wraps items in AnimatePresence for exit animations', () => {
    const src = readSrc('app/cart/page.tsx');
    expect(src).toContain('AnimatePresence');
    expect(src).toContain('CartItem');
  });
});
