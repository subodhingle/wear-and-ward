// ============================================================
// Product Types
// ============================================================

export interface ProductImage {
  url: string;
  alt: string;
  type: 'lifestyle' | 'detail' | 'model';
  order: number;
}

export interface Model3D {
  glbUrl: string;
  fileSize: number; // bytes
  polygonCount: number;
  textureResolution: number;
  dracoCompressed: boolean;
}

export interface Color {
  name: 'Sand' | 'Moss' | 'Carbon';
  hex: string;
  slug: 'sand' | 'moss' | 'carbon';
}

export interface Size {
  name: 'S' | 'M' | 'L' | 'XL';
  measurements: {
    chest: number; // cm
    length: number; // cm
    shoulder: number; // cm
  };
}

export interface ProductVariant {
  sku: string;
  color: string;
  size: string;
  stock: number;
  price?: number; // optional price override
}

export interface Feature {
  icon: string;
  title: string;
  description: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  currency: 'INR';

  // Visual assets
  images: ProductImage[];
  model3d: Model3D;

  // Variants
  colors: Color[];
  sizes: Size[];
  variants: ProductVariant[];

  // Features
  features: Feature[];
  fabricComposition: string;
  careInstructions: string[];

  // Metadata
  category: 'tshirt' | 'hoodie' | 'jacket';
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

// ============================================================
// Cart Types
// ============================================================

export interface CartItem {
  id: string; // unique cart item ID
  productId: string;
  variantSku: string;
  name: string;
  image: string;
  color: string;
  size: string;
  price: number;
  quantity: number;
  subtotal: number; // price × quantity
}

export interface Cart {
  items: CartItem[];
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  currency: 'INR';
  lastUpdated: Date;
}

// ============================================================
// Order Types
// ============================================================

export type OrderStatus =
  | 'pending'
  | 'paid'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type PaymentStatus =
  | 'pending'
  | 'processing'
  | 'succeeded'
  | 'failed'
  | 'refunded';

export interface Address {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: 'IN';
}

export interface OrderItem {
  productId: string;
  variantSku: string;
  name: string;
  color: string;
  size: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;

  // Customer info
  customer: {
    name: string;
    email: string;
    phone: string;
  };

  // Shipping
  shippingAddress: Address;
  shippingMethod: string;

  // Items
  items: OrderItem[];

  // Pricing
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  currency: 'INR';

  // Payment
  paymentMethod: 'stripe' | 'razorpay';
  paymentStatus: PaymentStatus;
  paymentId: string;

  // Timestamps
  createdAt: Date;
  paidAt?: Date;
  shippedAt?: Date;
  deliveredAt?: Date;
}

// ============================================================
// Configuration Types
// ============================================================

export interface VariantConfig {
  sku: string;
  color: string;
  size: string;
  stock: number;
}

export interface ProductConfigItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  images: string[];
  model3d: string; // URL to GLB file
  colors: string[]; // color slugs
  sizes: string[]; // size names
  variants: VariantConfig[];
  features: string[];
}

export interface ColorDefinition {
  name: string;
  slug: string;
  hex: string;
}

export interface SizeDefinition {
  name: string;
  measurements: {
    chest: number;
    length: number;
    shoulder: number;
  };
}

export interface ProductConfig {
  products: ProductConfigItem[];
  colors: ColorDefinition[];
  sizes: SizeDefinition[];
}

// ============================================================
// Filter Types
// ============================================================

export interface FilterState {
  colors: string[];
  sizes: string[];
}
