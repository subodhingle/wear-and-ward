/**
 * Unit tests for useCartStore (Zustand cart store)
 * Requirements: 8.1, 8.7, 9.2, 9.3, 9.4
 */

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
// Imports (after localStorage mock is in place)
// ---------------------------------------------------------------------------
import { useCartStore } from '../useCartStore';
import type { Product } from '@/types';

// ---------------------------------------------------------------------------
// Fixture helper
// ---------------------------------------------------------------------------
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
// Adding items
// ===========================================================================

describe('addItem', () => {
  it('creates a new item with quantity=1 and correct subtotal', () => {
    const product = makeProduct();
    useCartStore.getState().addItem(product, { color: 'sand', size: 'M' });

    const { items } = useCartStore.getState();
    expect(items).toHaveLength(1);
    expect(items[0].quantity).toBe(1);
    expect(items[0].subtotal).toBe(product.price); // 1999
  });

  it('increments quantity when the same product+color+size is added again', () => {
    const product = makeProduct();
    const variant = { color: 'sand', size: 'M' };

    useCartStore.getState().addItem(product, variant);
    useCartStore.getState().addItem(product, variant);

    const { items } = useCartStore.getState();
    expect(items).toHaveLength(1); // no duplicate
    expect(items[0].quantity).toBe(2);
    expect(items[0].subtotal).toBe(product.price * 2); // 3998
  });

  it('creates separate items for different color/size combinations', () => {
    const product = makeProduct({
      colors: [
        { name: 'Sand', hex: '#d8c3a5', slug: 'sand' },
        { name: 'Moss', hex: '#4a5e4a', slug: 'moss' },
      ],
    });

    useCartStore.getState().addItem(product, { color: 'sand', size: 'M' });
    useCartStore.getState().addItem(product, { color: 'moss', size: 'M' });

    const { items } = useCartStore.getState();
    expect(items).toHaveLength(2);
  });

  it('itemCount reflects total quantity across all items', () => {
    const product = makeProduct();
    const variant = { color: 'sand', size: 'M' };

    useCartStore.getState().addItem(product, variant);
    useCartStore.getState().addItem(product, variant); // qty becomes 2

    const product2 = makeProduct({ id: 'prod-002' });
    useCartStore.getState().addItem(product2, { color: 'sand', size: 'M' }); // qty 1

    expect(useCartStore.getState().itemCount).toBe(3);
  });

  it('hasItem returns true after adding and false before', () => {
    const product = makeProduct();

    expect(useCartStore.getState().hasItem(product.id, 'sand', 'M')).toBe(false);

    useCartStore.getState().addItem(product, { color: 'sand', size: 'M' });

    expect(useCartStore.getState().hasItem(product.id, 'sand', 'M')).toBe(true);
  });
});

// ===========================================================================
// Removing items
// ===========================================================================

describe('removeItem', () => {
  it('removes the item by id', () => {
    const product = makeProduct();
    useCartStore.getState().addItem(product, { color: 'sand', size: 'M' });

    const itemId = useCartStore.getState().items[0].id;
    useCartStore.getState().removeItem(itemId);

    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it('itemCount decreases correctly after removal', () => {
    const product = makeProduct();
    const variant = { color: 'sand', size: 'M' };

    useCartStore.getState().addItem(product, variant);
    useCartStore.getState().addItem(product, variant); // qty = 2

    const product2 = makeProduct({ id: 'prod-002' });
    useCartStore.getState().addItem(product2, { color: 'sand', size: 'M' }); // qty = 1

    // itemCount = 3 at this point
    const firstItemId = useCartStore.getState().items[0].id;
    useCartStore.getState().removeItem(firstItemId);

    // Only product2 remains with qty 1
    expect(useCartStore.getState().itemCount).toBe(1);
  });
});

// ===========================================================================
// Updating quantities
// ===========================================================================

describe('updateQuantity', () => {
  it('updates quantity and recalculates subtotal for a positive number', () => {
    const product = makeProduct();
    useCartStore.getState().addItem(product, { color: 'sand', size: 'M' });

    const itemId = useCartStore.getState().items[0].id;
    useCartStore.getState().updateQuantity(itemId, 5);

    const item = useCartStore.getState().items[0];
    expect(item.quantity).toBe(5);
    expect(item.subtotal).toBe(product.price * 5); // 9995
  });

  it('removes the item when quantity is set to 0', () => {
    const product = makeProduct();
    useCartStore.getState().addItem(product, { color: 'sand', size: 'M' });

    const itemId = useCartStore.getState().items[0].id;
    useCartStore.getState().updateQuantity(itemId, 0);

    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it('removes the item when quantity is set to a negative number', () => {
    const product = makeProduct();
    useCartStore.getState().addItem(product, { color: 'sand', size: 'M' });

    const itemId = useCartStore.getState().items[0].id;
    useCartStore.getState().updateQuantity(itemId, -3);

    expect(useCartStore.getState().items).toHaveLength(0);
  });
});

// ===========================================================================
// Computed properties
// ===========================================================================

describe('computed properties', () => {
  it('subtotal equals the sum of all item subtotals', () => {
    const p1 = makeProduct({ id: 'prod-001', price: 1999 });
    const p2 = makeProduct({ id: 'prod-002', price: 2999 });

    useCartStore.getState().addItem(p1, { color: 'sand', size: 'M' });
    useCartStore.getState().addItem(p2, { color: 'sand', size: 'M' });

    // p1 subtotal = 1999, p2 subtotal = 2999 → total subtotal = 4998
    expect(useCartStore.getState().subtotal).toBe(4998);
  });

  it('total = subtotal + ₹100 shipping when cart is non-empty', () => {
    const product = makeProduct({ price: 1999 });
    useCartStore.getState().addItem(product, { color: 'sand', size: 'M' });

    const { subtotal, total } = useCartStore.getState();
    expect(total).toBe(subtotal + 100);
  });

  it('total = 0 when cart is empty (no shipping charge)', () => {
    expect(useCartStore.getState().total).toBe(0);
  });

  it('itemCount equals the sum of all item quantities', () => {
    const p1 = makeProduct({ id: 'prod-001' });
    const p2 = makeProduct({ id: 'prod-002' });

    useCartStore.getState().addItem(p1, { color: 'sand', size: 'M' });
    useCartStore.getState().addItem(p1, { color: 'sand', size: 'M' }); // qty = 2
    useCartStore.getState().addItem(p2, { color: 'sand', size: 'M' }); // qty = 1

    expect(useCartStore.getState().itemCount).toBe(3);
  });
});

// ===========================================================================
// clearCart
// ===========================================================================

describe('clearCart', () => {
  it('empties the items array', () => {
    const product = makeProduct();
    useCartStore.getState().addItem(product, { color: 'sand', size: 'M' });
    useCartStore.getState().addItem(product, { color: 'sand', size: 'M' });

    useCartStore.getState().clearCart();

    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it('itemCount becomes 0 after clearCart', () => {
    const product = makeProduct();
    useCartStore.getState().addItem(product, { color: 'sand', size: 'M' });
    useCartStore.getState().addItem(product, { color: 'sand', size: 'M' });

    useCartStore.getState().clearCart();

    expect(useCartStore.getState().itemCount).toBe(0);
  });
});
