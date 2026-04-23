import { z } from 'zod';

// ============================================================
// Product Schemas
// ============================================================

export const ProductImageSchema = z.object({
  url: z.string().url(),
  alt: z.string().min(1),
  type: z.enum(['lifestyle', 'detail', 'model']),
  order: z.number().int().nonnegative(),
});

export const Model3DSchema = z.object({
  glbUrl: z.string().url(),
  fileSize: z.number().int().positive(),
  polygonCount: z.number().int().positive(),
  textureResolution: z.number().int().positive(),
  dracoCompressed: z.boolean(),
});

export const ColorSchema = z.object({
  name: z.enum(['Sand', 'Moss', 'Carbon']),
  hex: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'hex must be a valid 6-digit hex color'),
  slug: z.enum(['sand', 'moss', 'carbon']),
});

export const SizeSchema = z.object({
  name: z.enum(['S', 'M', 'L', 'XL']),
  measurements: z.object({
    chest: z.number().positive(),
    length: z.number().positive(),
    shoulder: z.number().positive(),
  }),
});

export const ProductVariantSchema = z.object({
  sku: z.string().min(1),
  color: z.string().min(1),
  size: z.string().min(1),
  stock: z.number().int().nonnegative(),
  price: z.number().positive().optional(),
});

export const FeatureSchema = z.object({
  icon: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
});

export const ProductSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().min(1),
  price: z.number().positive(),
  currency: z.literal('INR'),

  // Visual assets
  images: z.array(ProductImageSchema).min(1),
  model3d: Model3DSchema,

  // Variants
  colors: z.array(ColorSchema).min(1),
  sizes: z.array(SizeSchema).min(1),
  variants: z.array(ProductVariantSchema),

  // Features
  features: z.array(FeatureSchema),
  fabricComposition: z.string().min(1),
  careInstructions: z.array(z.string().min(1)),

  // Metadata
  category: z.enum(['tshirt', 'hoodie', 'jacket']),
  tags: z.array(z.string()),
  createdAt: z.union([z.date(), z.string().datetime()]),
  updatedAt: z.union([z.date(), z.string().datetime()]),
});

// ============================================================
// Cart Schemas
// ============================================================

export const CartItemSchema = z.object({
  id: z.string().min(1),
  productId: z.string().min(1),
  variantSku: z.string().min(1),
  name: z.string().min(1),
  image: z.string().min(1),
  color: z.string().min(1),
  size: z.string().min(1),
  price: z.number().positive(),
  quantity: z.number().int().positive(),
  subtotal: z.number().nonnegative(),
});

export const CartSchema = z.object({
  items: z.array(CartItemSchema),
  subtotal: z.number().nonnegative(),
  shipping: z.number().nonnegative(),
  tax: z.number().nonnegative(),
  total: z.number().nonnegative(),
  currency: z.literal('INR'),
  lastUpdated: z.union([z.date(), z.string().datetime()]),
});

// ============================================================
// Order Schemas
// ============================================================

export const AddressSchema = z.object({
  line1: z.string().min(1),
  line2: z.string().optional(),
  city: z.string().min(1),
  state: z.string().min(1),
  postalCode: z.string().min(1),
  country: z.literal('IN'),
});

export const OrderItemSchema = z.object({
  productId: z.string().min(1),
  variantSku: z.string().min(1),
  name: z.string().min(1),
  color: z.string().min(1),
  size: z.string().min(1),
  price: z.number().positive(),
  quantity: z.number().int().positive(),
  subtotal: z.number().nonnegative(),
});

export const OrderSchema = z.object({
  id: z.string().min(1),
  orderNumber: z.string().min(1),
  status: z.enum(['pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled']),

  // Customer info
  customer: z.object({
    name: z.string().min(1),
    email: z.string().email(),
    phone: z.string().min(1),
  }),

  // Shipping
  shippingAddress: AddressSchema,
  shippingMethod: z.string().min(1),

  // Items
  items: z.array(OrderItemSchema).min(1),

  // Pricing
  subtotal: z.number().nonnegative(),
  shipping: z.number().nonnegative(),
  tax: z.number().nonnegative(),
  total: z.number().nonnegative(),
  currency: z.literal('INR'),

  // Payment
  paymentMethod: z.enum(['stripe', 'razorpay']),
  paymentStatus: z.enum(['pending', 'processing', 'succeeded', 'failed', 'refunded']),
  paymentId: z.string().min(1),

  // Timestamps
  createdAt: z.union([z.date(), z.string().datetime()]),
  paidAt: z.union([z.date(), z.string().datetime()]).optional(),
  shippedAt: z.union([z.date(), z.string().datetime()]).optional(),
  deliveredAt: z.union([z.date(), z.string().datetime()]).optional(),
});

// ============================================================
// Configuration Schemas
// ============================================================

export const VariantConfigSchema = z.object({
  sku: z.string().min(1),
  color: z.string().min(1),
  size: z.string().min(1),
  stock: z.number().int().nonnegative(),
});

export const ProductConfigItemSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().min(1),
  price: z.number().positive(),
  images: z.array(z.string().min(1)),
  model3d: z.string().min(1),
  colors: z.array(z.string().min(1)),
  sizes: z.array(z.string().min(1)),
  variants: z.array(VariantConfigSchema),
  features: z.array(z.string().min(1)),
});

export const ColorDefinitionSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  hex: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'hex must be a valid 6-digit hex color'),
});

export const SizeDefinitionSchema = z.object({
  name: z.string().min(1),
  measurements: z.object({
    chest: z.number().positive(),
    length: z.number().positive(),
    shoulder: z.number().positive(),
  }),
});

export const ProductConfigSchema = z.object({
  products: z.array(ProductConfigItemSchema),
  colors: z.array(ColorDefinitionSchema),
  sizes: z.array(SizeDefinitionSchema),
});
