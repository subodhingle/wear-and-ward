import {
  validateProduct,
  validateCart,
  validateOrder,
  validateProductConfig,
} from '../index';
import type { Product, Cart, Order, ProductConfig } from '../../../types';

// ============================================================
// Fixtures
// ============================================================

const validProduct: Product = {
  id: 'prod-001',
  name: 'Classic Oversized Tee',
  slug: 'classic-oversized-tee',
  description: 'A premium oversized t-shirt made from cotton-tencel blend.',
  price: 1999,
  currency: 'INR',
  images: [
    {
      url: 'https://example.com/images/tee-sand.jpg',
      alt: 'Classic Oversized Tee in Sand',
      type: 'lifestyle',
      order: 1,
    },
  ],
  model3d: {
    glbUrl: 'https://example.com/models/tee.glb',
    fileSize: 1500000,
    polygonCount: 12000,
    textureResolution: 1024,
    dracoCompressed: true,
  },
  colors: [{ name: 'Sand', hex: '#d8c3a5', slug: 'sand' }],
  sizes: [
    {
      name: 'M',
      measurements: { chest: 104, length: 72, shoulder: 46 },
    },
  ],
  variants: [
    { sku: 'TEE-SAND-M', color: 'sand', size: 'M', stock: 10 },
  ],
  features: [
    { icon: 'wind', title: 'Breathable', description: 'Stays cool all day.' },
  ],
  fabricComposition: '60% Cotton, 40% Tencel',
  careInstructions: ['Machine wash cold', 'Do not tumble dry'],
  category: 'tshirt',
  tags: ['oversized', 'premium'],
  createdAt: new Date('2024-01-01T00:00:00.000Z'),
  updatedAt: new Date('2024-06-01T00:00:00.000Z'),
};

const validCart: Cart = {
  items: [
    {
      id: 'cart-item-1',
      productId: 'prod-001',
      variantSku: 'TEE-SAND-M',
      name: 'Classic Oversized Tee',
      image: 'https://example.com/images/tee-sand.jpg',
      color: 'Sand',
      size: 'M',
      price: 1999,
      quantity: 2,
      subtotal: 3998,
    },
  ],
  subtotal: 3998,
  shipping: 100,
  tax: 0,
  total: 4098,
  currency: 'INR',
  lastUpdated: new Date('2024-06-01T00:00:00.000Z'),
};

const validOrder: Order = {
  id: 'order-001',
  orderNumber: 'WW-2024-001',
  status: 'pending',
  customer: {
    name: 'Arjun Sharma',
    email: 'arjun@example.com',
    phone: '+919876543210',
  },
  shippingAddress: {
    line1: '42 MG Road',
    city: 'Bengaluru',
    state: 'Karnataka',
    postalCode: '560001',
    country: 'IN',
  },
  shippingMethod: 'standard',
  items: [
    {
      productId: 'prod-001',
      variantSku: 'TEE-SAND-M',
      name: 'Classic Oversized Tee',
      color: 'Sand',
      size: 'M',
      price: 1999,
      quantity: 1,
      subtotal: 1999,
    },
  ],
  subtotal: 1999,
  shipping: 100,
  tax: 0,
  total: 2099,
  currency: 'INR',
  paymentMethod: 'razorpay',
  paymentStatus: 'pending',
  paymentId: 'pay_abc123',
  createdAt: new Date('2024-06-01T00:00:00.000Z'),
};

const validProductConfig: ProductConfig = {
  products: [
    {
      id: 'prod-001',
      name: 'Classic Oversized Tee',
      slug: 'classic-oversized-tee',
      description: 'A premium oversized t-shirt.',
      price: 1999,
      images: ['https://example.com/images/tee-sand.jpg'],
      model3d: 'https://example.com/models/tee.glb',
      colors: ['sand', 'moss'],
      sizes: ['S', 'M', 'L', 'XL'],
      variants: [{ sku: 'TEE-SAND-M', color: 'sand', size: 'M', stock: 10 }],
      features: ['Breathable', 'Moisture Wicking'],
    },
  ],
  colors: [
    { name: 'Sand', slug: 'sand', hex: '#d8c3a5' },
    { name: 'Moss', slug: 'moss', hex: '#4a5e4a' },
  ],
  sizes: [
    { name: 'M', measurements: { chest: 104, length: 72, shoulder: 46 } },
  ],
};

// ============================================================
// Product validation tests
// ============================================================

describe('validateProduct', () => {
  it('returns success for a valid Product', () => {
    const result = validateProduct(validProduct);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.id).toBe('prod-001');
    }
  });

  it('fails with descriptive error when required field "id" is missing', () => {
    const { id: _id, ...withoutId } = validProduct;
    const result = validateProduct(withoutId);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toMatch(/id/i);
    }
  });

  it('fails when price is negative', () => {
    const result = validateProduct({ ...validProduct, price: -100 });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toMatch(/price/i);
    }
  });

  it('fails when price is zero', () => {
    const result = validateProduct({ ...validProduct, price: 0 });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toMatch(/price/i);
    }
  });

  it('fails when color name is not one of Sand/Moss/Carbon', () => {
    const invalidColors = [{ name: 'Blue', hex: '#0000ff', slug: 'blue' }];
    const result = validateProduct({ ...validProduct, colors: invalidColors });
    expect(result.success).toBe(false);
    if (!result.success) {
      // Error should mention the invalid value or the field
      expect(result.error.length).toBeGreaterThan(0);
    }
  });

  it('fails when color slug is invalid', () => {
    const invalidColors = [{ name: 'Sand', hex: '#d8c3a5', slug: 'yellow' }];
    const result = validateProduct({ ...validProduct, colors: invalidColors });
    expect(result.success).toBe(false);
  });

  it('fails when images array is empty', () => {
    const result = validateProduct({ ...validProduct, images: [] });
    expect(result.success).toBe(false);
  });

  it('fails when model3d is missing', () => {
    const { model3d: _m, ...withoutModel } = validProduct;
    const result = validateProduct(withoutModel);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toMatch(/model3d/i);
    }
  });

  it('fails when category is not a valid enum value', () => {
    const result = validateProduct({ ...validProduct, category: 'pants' });
    expect(result.success).toBe(false);
  });

  it('fails when price is a string instead of number', () => {
    const result = validateProduct({ ...validProduct, price: 'free' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toMatch(/price/i);
    }
  });
});

// ============================================================
// Cart validation tests
// ============================================================

describe('validateCart', () => {
  it('returns success for a valid Cart', () => {
    const result = validateCart(validCart);
    expect(result.success).toBe(true);
  });

  it('fails when currency is not INR', () => {
    const result = validateCart({ ...validCart, currency: 'USD' });
    expect(result.success).toBe(false);
  });

  it('fails when total is negative', () => {
    const result = validateCart({ ...validCart, total: -1 });
    expect(result.success).toBe(false);
  });

  it('fails when items is not an array', () => {
    const result = validateCart({ ...validCart, items: 'not-an-array' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.length).toBeGreaterThan(0);
    }
  });
});

// ============================================================
// Order validation tests
// ============================================================

describe('validateOrder', () => {
  it('returns success for a valid Order', () => {
    const result = validateOrder(validOrder);
    expect(result.success).toBe(true);
  });

  it('fails when status is not a valid enum value', () => {
    const result = validateOrder({ ...validOrder, status: 'unknown' });
    expect(result.success).toBe(false);
  });

  it('fails when customer email is invalid', () => {
    const result = validateOrder({
      ...validOrder,
      customer: { ...validOrder.customer, email: 'not-an-email' },
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.length).toBeGreaterThan(0);
    }
  });

  it('fails when shippingAddress country is not IN', () => {
    const result = validateOrder({
      ...validOrder,
      shippingAddress: { ...validOrder.shippingAddress, country: 'US' as 'IN' },
    });
    expect(result.success).toBe(false);
  });

  it('fails when items array is empty', () => {
    const result = validateOrder({ ...validOrder, items: [] });
    expect(result.success).toBe(false);
  });
});

// ============================================================
// Invalid JSON structure tests
// ============================================================

describe('validation with invalid JSON structures', () => {
  it('fails with descriptive message for null input', () => {
    const result = validateProduct(null);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.length).toBeGreaterThan(0);
    }
  });

  it('fails with descriptive message for empty object', () => {
    const result = validateProduct({});
    expect(result.success).toBe(false);
    if (!result.success) {
      // Should mention multiple missing required fields
      expect(result.error).toMatch(/id|name|price/i);
    }
  });

  it('fails with descriptive message for array input', () => {
    const result = validateCart([]);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.length).toBeGreaterThan(0);
    }
  });

  it('fails with descriptive message for string input', () => {
    const result = validateOrder('not-an-object');
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.length).toBeGreaterThan(0);
    }
  });
});

// ============================================================
// ProductConfig validation tests
// ============================================================

describe('validateProductConfig', () => {
  it('returns success for a valid ProductConfig', () => {
    const result = validateProductConfig(validProductConfig);
    expect(result.success).toBe(true);
  });

  it('fails when a product is missing required fields', () => {
    const invalidConfig = {
      ...validProductConfig,
      products: [{ id: 'p1' }], // missing many required fields
    };
    const result = validateProductConfig(invalidConfig);
    expect(result.success).toBe(false);
  });
});
