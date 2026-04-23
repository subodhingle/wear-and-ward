# Design Document: Wear & Ward 3D E-commerce Website

## Overview

The Wear & Ward 3D E-commerce Website is a premium, immersive web application that showcases Indian climate-focused luxury streetwear through interactive 3D product visualization. The system combines cutting-edge 3D rendering technology with seamless e-commerce functionality to deliver a luxury brand experience comparable to global premium brands.

### Design Philosophy

The design prioritizes three core principles:

1. **Premium Experience**: Every interaction should reinforce the luxury positioning through smooth animations, high-quality visuals, and attention to detail
2. **Performance First**: Despite rich 3D content, the site must load quickly and respond smoothly on all devices
3. **Conversion Optimization**: The user journey from discovery to checkout should be frictionless with minimal barriers to purchase

### Key Technical Decisions

- **Next.js 14 App Router**: Leverages React Server Components for optimal performance, automatic code splitting, and built-in optimization features
- **React Three Fiber**: Declarative 3D rendering using JSX syntax, providing better integration with React's component model than imperative Three.js
- **Zustand**: Lightweight state management (3KB) with built-in persistence middleware, avoiding Redux complexity
- **Tailwind CSS**: Utility-first styling enabling rapid development while maintaining design consistency
- **GLB with Draco Compression**: Industry-standard 3D format with geometric compression reducing file sizes by 60-80%

### System Boundaries

**In Scope:**
- Landing page with 3D hero experience
- Product collection browsing and filtering
- Interactive 3D product viewer
- Shopping cart management
- Checkout and payment processing
- Responsive design for mobile and desktop
- Performance optimization for 3D assets

**Out of Scope:**
- Backend API development (assumes existing REST API or Firebase)
- Content Management System (CMS) integration
- User authentication and account management
- Order fulfillment and inventory management systems
- Customer service chat functionality
- Product reviews and ratings

## Architecture

### System Architecture

```mermaid
graph TB
    subgraph "Client Layer"
        Browser[Web Browser]
        PWA[Progressive Web App]
    end
    
    subgraph "Presentation Layer - Next.js 14"
        AppRouter[App Router]
        ServerComponents[Server Components]
        ClientComponents[Client Components]
        
        subgraph "Page Routes"
            Landing[/ - Landing]
            Collection[/collection - Products]
            ProductDetail[/product/[id] - Detail]
            Cart[/cart - Shopping Cart]
            Checkout[/checkout - Payment]
        end
    end
    
    subgraph "State Management"
        ZustandStore[Zustand Store]
        LocalStorage[Browser LocalStorage]
        SessionState[Session State]
    end
    
    subgraph "3D Rendering Pipeline"
        R3F[React Three Fiber]
        ThreeJS[Three.js Engine]
        WebGL[WebGL Renderer]
        AssetLoader[GLB/GLTF Loader]
    end
    
    subgraph "External Services"
        PaymentGateway[Stripe/Razorpay API]
        Analytics[Google Analytics]
        EmailService[Email Service]
        CDN[CDN - 3D Assets & Images]
    end
    
    Browser --> AppRouter
    AppRouter --> ServerComponents
    AppRouter --> ClientComponents
    
    ClientComponents --> ZustandStore
    ZustandStore --> LocalStorage
    
    ClientComponents --> R3F
    R3F --> ThreeJS
    ThreeJS --> WebGL
    ThreeJS --> AssetLoader
    AssetLoader --> CDN
    
    ClientComponents --> PaymentGateway
    ClientComponents --> Analytics
    ServerComponents --> EmailService
    
    Landing --> ServerComponents
    Collection --> ServerComponents
    ProductDetail --> ClientComponents
    Cart --> ClientComponents
    Checkout --> ClientComponents
```

### Architecture Layers

#### 1. Presentation Layer (Next.js 14 App Router)

**Server Components** (Default):
- Landing page static content
- Product collection grid (initial render)
- SEO-critical content
- Benefits: Zero JavaScript bundle, faster initial load, better SEO

**Client Components** (Interactive):
- 3D Product Viewer
- Cart management UI
- Filter controls
- Animation components
- Benefits: Rich interactivity, state management, real-time updates

#### 2. State Management Layer (Zustand)

**Global Stores**:
- `useCartStore`: Cart items, quantities, totals
- `useUIStore`: Modal states, loading indicators, toast notifications
- `useProductStore`: Selected variants, filter states

**Persistence Strategy**:
- Cart data persisted to localStorage on every mutation
- Hydration on app initialization
- Optimistic updates for immediate UI feedback

#### 3. 3D Rendering Pipeline

**Asset Loading Flow**:
1. User navigates to product page
2. Skeleton loader displays immediately
3. GLB file loads asynchronously from CDN
4. Draco decoder decompresses geometry
5. Textures load and apply to material
6. 3D model renders with HDR lighting
7. Idle rotation animation begins

**Performance Optimizations**:
- Lazy loading: 3D assets load only when needed
- Progressive loading: Low-res preview → High-res model
- Level of Detail (LOD): Simplified models on mobile
- Texture compression: WebP format, max 1024x1024
- Geometry optimization: <10k polygons per model

#### 4. Data Flow Architecture

```mermaid
sequenceDiagram
    participant User
    participant UI
    participant Store
    participant API
    participant Payment
    
    User->>UI: Browse Products
    UI->>API: Fetch Product Data
    API-->>UI: Product List
    UI-->>User: Display Collection
    
    User->>UI: Select Product
    UI->>Store: Load Product Details
    Store-->>UI: Product + Variants
    UI->>UI: Render 3D Model
    UI-->>User: Interactive Viewer
    
    User->>UI: Add to Cart
    UI->>Store: addToCart(product, variant)
    Store->>Store: Update Cart State
    Store->>LocalStorage: Persist Cart
    Store-->>UI: Updated Cart Count
    UI-->>User: Confirmation Animation
    
    User->>UI: Proceed to Checkout
    UI->>Store: Get Cart Items
    Store-->>UI: Cart Data
    UI-->>User: Checkout Form
    
    User->>UI: Submit Payment
    UI->>Payment: Process Payment
    Payment-->>UI: Payment Result
    UI->>API: Create Order
    API-->>UI: Order Confirmation
    UI-->>User: Success Page
```

## Components and Interfaces

### Component Hierarchy

```
App (Root Layout)
├── Navbar (Global)
│   ├── Logo
│   ├── NavigationLinks
│   ├── CartIcon (with badge)
│   └── MobileMenu
├── Page Content (Route-specific)
│   ├── Landing Page
│   │   ├── Hero3D
│   │   │   ├── Canvas (R3F)
│   │   │   ├── ProductModel3D
│   │   │   ├── CameraController
│   │   │   └── Lighting
│   │   ├── BrandStatement
│   │   ├── ColorShowcase
│   │   │   └── ColorCard (x3)
│   │   ├── ProductHighlights
│   │   │   └── FeatureCard (x4)
│   │   └── FabricStory
│   │
│   ├── Collection Page
│   │   ├── FilterBar
│   │   │   ├── ColorFilter
│   │   │   └── SizeFilter
│   │   └── ProductGrid
│   │       └── ProductCard (multiple)
│   │           ├── ProductImage
│   │           ├── ProductInfo
│   │           ├── ColorSwatches
│   │           └── QuickViewButton
│   │
│   ├── Product Detail Page
│   │   ├── ProductViewer3D
│   │   │   ├── Canvas (R3F)
│   │   │   ├── ProductModel3D
│   │   │   ├── OrbitControls
│   │   │   ├── Environment (HDR)
│   │   │   └── LoadingProgress
│   │   ├── ProductImageGallery
│   │   │   ├── MainImage
│   │   │   └── ThumbnailStrip
│   │   ├── ProductInfo
│   │   │   ├── ProductTitle
│   │   │   ├── ProductPrice
│   │   │   └── ProductDescription
│   │   ├── VariantSelector
│   │   │   ├── ColorSwatches
│   │   │   └── SizeButtons
│   │   ├── AddToCartButton
│   │   └── FeatureList
│   │
│   ├── Cart Page
│   │   ├── CartItemList
│   │   │   └── CartItem (multiple)
│   │   │       ├── ItemImage
│   │   │       ├── ItemDetails
│   │   │       ├── QuantityControls
│   │   │       └── RemoveButton
│   │   ├── CartSummary
│   │   │   ├── Subtotal
│   │   │   ├── Shipping
│   │   │   └── Total
│   │   └── CheckoutButton
│   │
│   └── Checkout Page
│       ├── CheckoutForm
│       │   ├── ShippingAddress
│       │   └── ContactInfo
│       ├── OrderSummary
│       │   └── OrderItem (multiple)
│       └── PaymentSection
│           └── StripeElements / RazorpayButton
│
└── Footer (Global)
    ├── FooterLinks
    ├── SocialLinks
    └── Newsletter
```

### Core Component Specifications

#### 1. Hero3D Component

**Purpose**: Immersive 3D landing experience showcasing premium product quality

**Props**:
```typescript
interface Hero3DProps {
  modelUrl: string;
  tagline: string;
  ctaText: string;
  ctaLink: string;
}
```

**Behavior**:
- Loads 3D model with skeleton loader
- Implements mouse-follow rotation (desktop)
- Displays static fallback image on mobile
- Fades in tagline after model loads
- Auto-rotates when idle (5°/second)

**Performance Targets**:
- Model load: <2 seconds on 4G
- Frame rate: 60 FPS on desktop, 30 FPS on mobile
- File size: <2MB compressed

**Dependencies**:
- `@react-three/fiber`
- `@react-three/drei` (useGLTF, Environment, OrbitControls)
- `framer-motion` (tagline animation)

---

#### 2. ProductViewer3D Component

**Purpose**: Interactive 3D product inspection with gesture controls

**Props**:
```typescript
interface ProductViewer3DProps {
  modelUrl: string;
  colorVariant: 'sand' | 'moss' | 'carbon';
  onLoadComplete?: () => void;
  onLoadError?: (error: Error) => void;
  fallbackImage: string;
}
```

**Behavior**:
- Drag to rotate (360° horizontal, 90° vertical)
- Pinch/scroll to zoom (50%-200%)
- Updates material color on variant change
- Displays loading progress (0-100%)
- Falls back to image on load failure

**State Management**:
```typescript
const [isLoading, setIsLoading] = useState(true);
const [loadProgress, setLoadProgress] = useState(0);
const [hasError, setHasError] = useState(false);
```

**3D Scene Configuration**:
- Camera: PerspectiveCamera, FOV 45°, position [0, 0, 5]
- Lighting: HDR environment map + directional light
- Controls: OrbitControls with damping enabled
- Background: Transparent or gradient

---

#### 3. ProductCard Component

**Purpose**: Compact product preview with hover effects

**Props**:
```typescript
interface ProductCardProps {
  product: {
    id: string;
    name: string;
    price: number;
    images: string[];
    colors: Color[];
    slug: string;
  };
  onQuickView?: (productId: string) => void;
}
```

**Behavior**:
- 3D tilt effect on hover (desktop)
- Scale to 103% on hover
- Lazy load images beyond viewport
- Navigate to product page on click
- Display color swatches (max 3 visible)

**Animation**:
```typescript
// Framer Motion variants
const cardVariants = {
  initial: { opacity: 0, y: 40 },
  animate: { opacity: 1, y: 0 },
  hover: { scale: 1.03, transition: { duration: 0.3 } }
};
```

---

#### 4. VariantSelector Component

**Purpose**: Color and size selection with stock validation

**Props**:
```typescript
interface VariantSelectorProps {
  colors: Color[];
  sizes: Size[];
  selectedColor: string;
  selectedSize: string;
  stockStatus: Record<string, number>; // variant key -> stock count
  onColorChange: (color: string) => void;
  onSizeChange: (size: string) => void;
}
```

**Behavior**:
- Highlight selected color/size
- Disable out-of-stock options
- Display "Out of Stock" label
- Update price based on variant
- Validate selection before add-to-cart

**Validation Logic**:
```typescript
const isVariantAvailable = (color: string, size: string): boolean => {
  const variantKey = `${color}-${size}`;
  return stockStatus[variantKey] > 0;
};
```

---

#### 5. CartItem Component

**Purpose**: Individual cart item with quantity controls

**Props**:
```typescript
interface CartItemProps {
  item: {
    id: string;
    productId: string;
    name: string;
    image: string;
    color: string;
    size: string;
    price: number;
    quantity: number;
  };
  onQuantityChange: (id: string, newQuantity: number) => void;
  onRemove: (id: string) => void;
}
```

**Behavior**:
- Increment/decrement quantity
- Remove item when quantity reaches 0
- Display line total (price × quantity)
- Optimistic UI updates
- Animate removal

---

#### 6. FilterBar Component

**Purpose**: Product filtering by color and size

**Props**:
```typescript
interface FilterBarProps {
  availableColors: Color[];
  availableSizes: Size[];
  selectedFilters: {
    colors: string[];
    sizes: string[];
  };
  productCount: number;
  onFilterChange: (filters: FilterState) => void;
}
```

**Behavior**:
- Multi-select filters (AND logic)
- Display active filter count
- Show matching product count
- Clear all filters button
- Persist filters in URL params

**Filter Logic**:
```typescript
const filterProducts = (products: Product[], filters: FilterState) => {
  return products.filter(product => {
    const colorMatch = filters.colors.length === 0 || 
      filters.colors.some(c => product.colors.includes(c));
    const sizeMatch = filters.sizes.length === 0 || 
      filters.sizes.some(s => product.sizes.includes(s));
    return colorMatch && sizeMatch;
  });
};
```

## Data Models

### Product Schema

```typescript
interface Product {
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

interface ProductImage {
  url: string;
  alt: string;
  type: 'lifestyle' | 'detail' | 'model';
  order: number;
}

interface Model3D {
  glbUrl: string;
  fileSize: number; // bytes
  polygonCount: number;
  textureResolution: number;
  dracoCompressed: boolean;
}

interface Color {
  name: 'Sand' | 'Moss' | 'Carbon';
  hex: string;
  slug: 'sand' | 'moss' | 'carbon';
}

interface Size {
  name: 'S' | 'M' | 'L' | 'XL';
  measurements: {
    chest: number; // cm
    length: number; // cm
    shoulder: number; // cm
  };
}

interface ProductVariant {
  sku: string;
  color: string;
  size: string;
  stock: number;
  price: number; // optional price override
}

interface Feature {
  icon: string;
  title: string;
  description: string;
}
```

### Cart Schema

```typescript
interface Cart {
  items: CartItem[];
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  currency: 'INR';
  lastUpdated: Date;
}

interface CartItem {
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
```

### Order Schema

```typescript
interface Order {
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

type OrderStatus = 
  | 'pending' 
  | 'paid' 
  | 'processing' 
  | 'shipped' 
  | 'delivered' 
  | 'cancelled';

type PaymentStatus = 
  | 'pending' 
  | 'processing' 
  | 'succeeded' 
  | 'failed' 
  | 'refunded';

interface Address {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: 'IN';
}

interface OrderItem {
  productId: string;
  variantSku: string;
  name: string;
  color: string;
  size: string;
  price: number;
  quantity: number;
  subtotal: number;
}
```

### Configuration Schema (JSON)

```typescript
interface ProductConfig {
  products: ProductConfigItem[];
  colors: ColorDefinition[];
  sizes: SizeDefinition[];
}

interface ProductConfigItem {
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

interface VariantConfig {
  sku: string;
  color: string;
  size: string;
  stock: number;
}

interface ColorDefinition {
  name: string;
  slug: string;
  hex: string;
}

interface SizeDefinition {
  name: string;
  measurements: {
    chest: number;
    length: number;
    shoulder: number;
  };
}
```

**JSON Schema Validation**:
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "required": ["products", "colors", "sizes"],
  "properties": {
    "products": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["id", "name", "price", "colors", "sizes", "images", "model3d"],
        "properties": {
          "id": { "type": "string" },
          "name": { "type": "string", "minLength": 1 },
          "price": { "type": "number", "minimum": 0 },
          "colors": { 
            "type": "array", 
            "items": { "enum": ["sand", "moss", "carbon"] },
            "minItems": 1
          },
          "sizes": {
            "type": "array",
            "items": { "enum": ["S", "M", "L", "XL"] },
            "minItems": 1
          },
          "images": {
            "type": "array",
            "items": { "type": "string", "format": "uri" },
            "minItems": 1
          },
          "model3d": { "type": "string", "format": "uri" }
        }
      }
    }
  }
}
```


## State Management Architecture

### Zustand Store Design

#### Cart Store

```typescript
// stores/useCartStore.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface CartState {
  items: CartItem[];
  
  // Computed values
  itemCount: number;
  subtotal: number;
  total: number;
  
  // Actions
  addItem: (product: Product, variant: { color: string; size: string }) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  
  // Helpers
  getItem: (productId: string, color: string, size: string) => CartItem | undefined;
  hasItem: (productId: string, color: string, size: string) => boolean;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      
      get itemCount() {
        return get().items.reduce((sum, item) => sum + item.quantity, 0);
      },
      
      get subtotal() {
        return get().items.reduce((sum, item) => sum + item.subtotal, 0);
      },
      
      get total() {
        const subtotal = get().subtotal;
        const shipping = subtotal > 0 ? 100 : 0; // ₹100 flat shipping
        return subtotal + shipping;
      },
      
      addItem: (product, variant) => {
        const existingItem = get().getItem(product.id, variant.color, variant.size);
        
        if (existingItem) {
          // Increment quantity
          set(state => ({
            items: state.items.map(item =>
              item.id === existingItem.id
                ? { ...item, quantity: item.quantity + 1, subtotal: item.price * (item.quantity + 1) }
                : item
            )
          }));
        } else {
          // Add new item
          const newItem: CartItem = {
            id: `${product.id}-${variant.color}-${variant.size}`,
            productId: product.id,
            variantSku: `${product.id}-${variant.color}-${variant.size}`,
            name: product.name,
            image: product.images[0].url,
            color: variant.color,
            size: variant.size,
            price: product.price,
            quantity: 1,
            subtotal: product.price
          };
          
          set(state => ({ items: [...state.items, newItem] }));
        }
      },
      
      removeItem: (itemId) => {
        set(state => ({
          items: state.items.filter(item => item.id !== itemId)
        }));
      },
      
      updateQuantity: (itemId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(itemId);
          return;
        }
        
        set(state => ({
          items: state.items.map(item =>
            item.id === itemId
              ? { ...item, quantity, subtotal: item.price * quantity }
              : item
          )
        }));
      },
      
      clearCart: () => {
        set({ items: [] });
      },
      
      getItem: (productId, color, size) => {
        const itemId = `${productId}-${color}-${size}`;
        return get().items.find(item => item.id === itemId);
      },
      
      hasItem: (productId, color, size) => {
        return get().getItem(productId, color, size) !== undefined;
      }
    }),
    {
      name: 'wear-ward-cart',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }) // Only persist items
    }
  )
);
```

#### UI Store

```typescript
// stores/useUIStore.ts
import { create } from 'zustand';

interface UIState {
  // Modal states
  isQuickViewOpen: boolean;
  quickViewProductId: string | null;
  isMobileMenuOpen: boolean;
  
  // Loading states
  isPageLoading: boolean;
  is3DLoading: boolean;
  isCheckoutProcessing: boolean;
  
  // Toast notifications
  toasts: Toast[];
  
  // Actions
  openQuickView: (productId: string) => void;
  closeQuickView: () => void;
  toggleMobileMenu: () => void;
  setPageLoading: (loading: boolean) => void;
  set3DLoading: (loading: boolean) => void;
  setCheckoutProcessing: (processing: boolean) => void;
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
}

interface Toast {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
  duration?: number;
}

export const useUIStore = create<UIState>((set, get) => ({
  isQuickViewOpen: false,
  quickViewProductId: null,
  isMobileMenuOpen: false,
  isPageLoading: false,
  is3DLoading: false,
  isCheckoutProcessing: false,
  toasts: [],
  
  openQuickView: (productId) => {
    set({ isQuickViewOpen: true, quickViewProductId: productId });
  },
  
  closeQuickView: () => {
    set({ isQuickViewOpen: false, quickViewProductId: null });
  },
  
  toggleMobileMenu: () => {
    set(state => ({ isMobileMenuOpen: !state.isMobileMenuOpen }));
  },
  
  setPageLoading: (loading) => {
    set({ isPageLoading: loading });
  },
  
  set3DLoading: (loading) => {
    set({ is3DLoading: loading });
  },
  
  setCheckoutProcessing: (processing) => {
    set({ isCheckoutProcessing: processing });
  },
  
  addToast: (toast) => {
    const id = Math.random().toString(36).substr(2, 9);
    const newToast = { ...toast, id };
    set(state => ({ toasts: [...state.toasts, newToast] }));
    
    // Auto-remove after duration
    const duration = toast.duration || 3000;
    setTimeout(() => {
      get().removeToast(id);
    }, duration);
  },
  
  removeToast: (id) => {
    set(state => ({ toasts: state.toasts.filter(t => t.id !== id) }));
  }
}));
```

#### Product Store

```typescript
// stores/useProductStore.ts
import { create } from 'zustand';

interface ProductState {
  // Current product detail page
  selectedColor: string | null;
  selectedSize: string | null;
  
  // Collection page filters
  filters: {
    colors: string[];
    sizes: string[];
  };
  
  // Actions
  setSelectedColor: (color: string) => void;
  setSelectedSize: (size: string) => void;
  resetSelection: () => void;
  setFilters: (filters: Partial<ProductState['filters']>) => void;
  clearFilters: () => void;
}

export const useProductStore = create<ProductState>((set) => ({
  selectedColor: null,
  selectedSize: null,
  filters: {
    colors: [],
    sizes: []
  },
  
  setSelectedColor: (color) => {
    set({ selectedColor: color });
  },
  
  setSelectedSize: (size) => {
    set({ selectedSize: size });
  },
  
  resetSelection: () => {
    set({ selectedColor: null, selectedSize: null });
  },
  
  setFilters: (newFilters) => {
    set(state => ({
      filters: { ...state.filters, ...newFilters }
    }));
  },
  
  clearFilters: () => {
    set({ filters: { colors: [], sizes: [] } });
  }
}));
```

### State Hydration Strategy

**Problem**: Zustand persist middleware causes hydration mismatch in Next.js SSR

**Solution**: Delayed hydration pattern

```typescript
// hooks/useHydration.ts
import { useEffect, useState } from 'react';

export function useHydration() {
  const [isHydrated, setIsHydrated] = useState(false);
  
  useEffect(() => {
    setIsHydrated(true);
  }, []);
  
  return isHydrated;
}

// Usage in components
function CartIcon() {
  const isHydrated = useHydration();
  const itemCount = useCartStore(state => state.itemCount);
  
  return (
    <div>
      <ShoppingBagIcon />
      {isHydrated && itemCount > 0 && (
        <span className="badge">{itemCount}</span>
      )}
    </div>
  );
}
```

## 3D Rendering Pipeline

### Asset Preparation Workflow

```mermaid
graph LR
    A[3D Model Source<br/>FBX/OBJ] --> B[Blender Import]
    B --> C[Retopology<br/><10k polygons]
    C --> D[UV Unwrap]
    D --> E[Texture Baking<br/>1024x1024]
    E --> F[Material Setup<br/>PBR workflow]
    F --> G[Export GLB<br/>Draco enabled]
    G --> H[Validation<br/>gltf-validator]
    H --> I[CDN Upload]
    I --> J[Production Ready]
```

### Model Optimization Checklist

**Geometry**:
- ✓ Polygon count: <10,000 triangles
- ✓ Remove hidden faces
- ✓ Merge duplicate vertices
- ✓ Apply Draco compression (60-80% reduction)

**Textures**:
- ✓ Resolution: 1024x1024 max (512x512 for mobile)
- ✓ Format: WebP or JPEG (not PNG)
- ✓ Combine maps: Use texture atlasing
- ✓ Compression: 80% quality JPEG

**Materials**:
- ✓ Use PBR workflow (Base Color, Metallic, Roughness, Normal)
- ✓ Limit to 1-2 materials per model
- ✓ Avoid transparency where possible

**File Size Targets**:
- Desktop: <2MB per model
- Mobile: <1MB per model
- Total page weight: <5MB including all assets

### React Three Fiber Implementation

#### Scene Setup

```typescript
// components/3d/ProductScene.tsx
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, useGLTF, useProgress } from '@react-three/drei';
import { Suspense } from 'react';

interface ProductSceneProps {
  modelUrl: string;
  colorVariant: string;
  onLoadComplete?: () => void;
}

export function ProductScene({ modelUrl, colorVariant, onLoadComplete }: ProductSceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, 5], fov: 45 }}
      gl={{ 
        antialias: true, 
        alpha: true,
        powerPreference: 'high-performance'
      }}
      dpr={[1, 2]} // Adaptive pixel ratio
    >
      <Suspense fallback={<LoadingIndicator />}>
        <ProductModel 
          url={modelUrl} 
          color={colorVariant}
          onLoad={onLoadComplete}
        />
        <Environment preset="studio" />
        <OrbitControls 
          enablePan={false}
          enableZoom={true}
          minDistance={3}
          maxDistance={8}
          maxPolarAngle={Math.PI / 2}
        />
      </Suspense>
    </Canvas>
  );
}

function ProductModel({ url, color, onLoad }: { url: string; color: string; onLoad?: () => void }) {
  const { scene, materials } = useGLTF(url);
  
  useEffect(() => {
    // Update material color
    if (materials.Fabric) {
      materials.Fabric.color.set(getColorHex(color));
    }
    onLoad?.();
  }, [color, materials, onLoad]);
  
  return <primitive object={scene} />;
}

function LoadingIndicator() {
  const { progress } = useProgress();
  
  return (
    <Html center>
      <div className="loading-spinner">
        <div className="spinner" />
        <p>{Math.round(progress)}%</p>
      </div>
    </Html>
  );
}

// Preload models
useGLTF.preload('/models/tshirt-sand.glb');
```

#### Lighting Configuration

```typescript
// components/3d/Lighting.tsx
export function StudioLighting() {
  return (
    <>
      {/* Key light */}
      <directionalLight
        position={[5, 5, 5]}
        intensity={1.5}
        castShadow
      />
      
      {/* Fill light */}
      <directionalLight
        position={[-5, 3, -5]}
        intensity={0.5}
      />
      
      {/* Rim light */}
      <directionalLight
        position={[0, 5, -5]}
        intensity={0.8}
      />
      
      {/* Ambient light */}
      <ambientLight intensity={0.3} />
      
      {/* HDR environment */}
      <Environment
        files="/hdri/studio.hdr"
        background={false}
      />
    </>
  );
}
```

#### Mobile Optimization

```typescript
// hooks/use3DOptimization.ts
import { useMediaQuery } from '@/hooks/useMediaQuery';

export function use3DOptimization() {
  const isMobile = useMediaQuery('(max-width: 768px)');
  const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  
  return {
    // Use lower quality model on mobile
    modelUrl: isMobile ? '/models/tshirt-mobile.glb' : '/models/tshirt-desktop.glb',
    
    // Reduce pixel ratio on mobile
    dpr: isMobile ? [1, 1.5] : [1, 2],
    
    // Disable animations if user prefers
    enableAnimations: !prefersReducedMotion,
    
    // Simplify shadows on mobile
    shadowMapSize: isMobile ? 512 : 1024,
    
    // Reduce antialiasing on mobile
    antialias: !isMobile
  };
}
```

### Gesture Controls

```typescript
// components/3d/GestureControls.tsx
import { useThree } from '@react-three/fiber';
import { useGesture } from '@use-gesture/react';

export function GestureControls() {
  const { camera, gl } = useThree();
  
  const bind = useGesture({
    onDrag: ({ offset: [x, y] }) => {
      // Rotate camera based on drag
      camera.position.x = x * 0.01;
      camera.position.y = y * 0.01;
      camera.lookAt(0, 0, 0);
    },
    
    onPinch: ({ offset: [scale] }) => {
      // Zoom camera based on pinch
      camera.zoom = Math.max(0.5, Math.min(2, scale));
      camera.updateProjectionMatrix();
    }
  });
  
  useEffect(() => {
    const element = gl.domElement;
    const cleanup = bind();
    return () => cleanup();
  }, [bind, gl]);
  
  return null;
}
```

## Performance Optimization

### Code Splitting Strategy

```typescript
// app/layout.tsx - Root layout with minimal bundle
import { Inter, Playfair_Display } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair' });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body>
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}

// app/product/[id]/page.tsx - Dynamic import for 3D viewer
import dynamic from 'next/dynamic';

const ProductViewer3D = dynamic(
  () => import('@/components/3d/ProductViewer3D'),
  { 
    ssr: false, // Disable SSR for 3D components
    loading: () => <ProductViewerSkeleton />
  }
);

export default function ProductPage({ params }: { params: { id: string } }) {
  return (
    <div>
      <ProductViewer3D modelUrl={`/models/${params.id}.glb`} />
      <ProductInfo productId={params.id} />
    </div>
  );
}
```

### Image Optimization

```typescript
// components/ProductImage.tsx
import Image from 'next/image';

interface ProductImageProps {
  src: string;
  alt: string;
  priority?: boolean;
}

export function ProductImage({ src, alt, priority = false }: ProductImageProps) {
  return (
    <Image
      src={src}
      alt={alt}
      width={800}
      height={1000}
      priority={priority}
      quality={85}
      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
      placeholder="blur"
      blurDataURL={generateBlurDataURL(src)}
    />
  );
}

function generateBlurDataURL(src: string): string {
  // Generate low-quality placeholder
  return `data:image/svg+xml;base64,${toBase64(shimmer(800, 1000))}`;
}
```

### Lazy Loading Implementation

```typescript
// components/LazyProductGrid.tsx
import { useInView } from 'react-intersection-observer';

export function LazyProductGrid({ products }: { products: Product[] }) {
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1
  });
  
  return (
    <div ref={ref} className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {inView ? (
        products.map(product => (
          <ProductCard key={product.id} product={product} />
        ))
      ) : (
        <ProductGridSkeleton count={products.length} />
      )}
    </div>
  );
}
```

### Bundle Analysis Configuration

```javascript
// next.config.js
const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true'
});

module.exports = withBundleAnalyzer({
  webpack: (config, { isServer }) => {
    // Optimize Three.js bundle
    if (!isServer) {
      config.resolve.alias = {
        ...config.resolve.alias,
        'three': 'three/build/three.module.js'
      };
    }
    
    return config;
  },
  
  // Image optimization
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384]
  },
  
  // Compression
  compress: true,
  
  // Production optimizations
  swcMinify: true,
  reactStrictMode: true
});
```

### Performance Monitoring

```typescript
// lib/analytics.ts
export function reportWebVitals(metric: NextWebVitalsMetric) {
  // Send to Google Analytics
  if (window.gtag) {
    window.gtag('event', metric.name, {
      value: Math.round(metric.value),
      event_label: metric.id,
      non_interaction: true
    });
  }
  
  // Log to console in development
  if (process.env.NODE_ENV === 'development') {
    console.log(metric);
  }
}

// Track 3D load performance
export function track3DLoadTime(modelUrl: string, loadTime: number) {
  if (window.gtag) {
    window.gtag('event', '3d_model_load', {
      model_url: modelUrl,
      load_time: loadTime,
      event_category: 'performance'
    });
  }
}
```


## Animation System

### Framer Motion Configuration

```typescript
// lib/motion.ts
import { Variants } from 'framer-motion';

// Page transitions
export const pageVariants: Variants = {
  initial: { opacity: 0, scale: 0.98 },
  animate: { 
    opacity: 1, 
    scale: 1,
    transition: { duration: 0.3, ease: 'easeOut' }
  },
  exit: { 
    opacity: 0, 
    scale: 0.98,
    transition: { duration: 0.2, ease: 'easeIn' }
  }
};

// Scroll reveal
export const scrollRevealVariants: Variants = {
  hidden: { opacity: 0, y: 40 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.6, ease: 'easeOut' }
  }
};

// Stagger children
export const staggerContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2
    }
  }
};

// Card hover
export const cardHoverVariants: Variants = {
  initial: { scale: 1 },
  hover: { 
    scale: 1.03,
    transition: { duration: 0.3, ease: 'easeOut' }
  }
};

// Button press
export const buttonVariants: Variants = {
  initial: { scale: 1 },
  tap: { scale: 0.95 },
  hover: { scale: 1.02 }
};
```

### Scroll-Based Animations

```typescript
// components/ScrollReveal.tsx
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';

interface ScrollRevealProps {
  children: React.ReactNode;
  delay?: number;
}

export function ScrollReveal({ children, delay = 0 }: ScrollRevealProps) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });
  
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
      transition={{ duration: 0.6, delay, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}

// Usage
<ScrollReveal delay={0.2}>
  <h2>Premium Streetwear</h2>
</ScrollReveal>
```

### Parallax Effect

```typescript
// components/ParallaxSection.tsx
import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';

export function ParallaxSection({ children }: { children: React.ReactNode }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start']
  });
  
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '50%']);
  
  return (
    <div ref={ref} className="relative overflow-hidden">
      <motion.div style={{ y }}>
        {children}
      </motion.div>
    </div>
  );
}
```

### Add to Cart Animation

```typescript
// components/AddToCartButton.tsx
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';

export function AddToCartButton({ onAdd }: { onAdd: () => void }) {
  const [isAdded, setIsAdded] = useState(false);
  
  const handleClick = () => {
    onAdd();
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };
  
  return (
    <motion.button
      onClick={handleClick}
      variants={buttonVariants}
      initial="initial"
      whileHover="hover"
      whileTap="tap"
      className="btn-primary"
    >
      <AnimatePresence mode="wait">
        {isAdded ? (
          <motion.span
            key="added"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="flex items-center gap-2"
          >
            <CheckIcon /> Added to Cart
          </motion.span>
        ) : (
          <motion.span
            key="add"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            Add to Cart
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
```

### Reduced Motion Support

```typescript
// hooks/useReducedMotion.ts
import { useEffect, useState } from 'react';

export function useReducedMotion() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
    
    const handleChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };
    
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);
  
  return prefersReducedMotion;
}

// Apply in motion components
const shouldAnimate = !useReducedMotion();

<motion.div
  animate={shouldAnimate ? { opacity: 1, y: 0 } : { opacity: 1 }}
>
  {children}
</motion.div>
```

## Error Handling

### Error Boundary Implementation

```typescript
// components/ErrorBoundary.tsx
'use client';

import { Component, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }
  
  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }
  
  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
    
    // Log to error tracking service
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'exception', {
        description: error.message,
        fatal: false
      });
    }
  }
  
  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="error-container">
          <h2>Something went wrong</h2>
          <p>We're sorry for the inconvenience. Please try refreshing the page.</p>
          <button onClick={() => window.location.reload()}>
            Refresh Page
          </button>
        </div>
      );
    }
    
    return this.props.children;
  }
}
```

### 3D Loading Error Handling

```typescript
// components/3d/ProductViewer3D.tsx
import { useState } from 'react';

export function ProductViewer3D({ modelUrl, fallbackImage }: Props) {
  const [loadError, setLoadError] = useState(false);
  
  if (loadError) {
    return (
      <div className="fallback-container">
        <Image 
          src={fallbackImage} 
          alt="Product" 
          fill 
          className="object-cover"
        />
        <div className="error-overlay">
          <p>3D viewer unavailable</p>
          <button onClick={() => setLoadError(false)}>
            Try Again
          </button>
        </div>
      </div>
    );
  }
  
  return (
    <ErrorBoundary fallback={<FallbackImage src={fallbackImage} />}>
      <Suspense fallback={<LoadingSkeleton />}>
        <Canvas>
          <ProductModel 
            url={modelUrl}
            onError={() => setLoadError(true)}
          />
        </Canvas>
      </Suspense>
    </ErrorBoundary>
  );
}
```

### API Error Handling

```typescript
// lib/api.ts
export class APIError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public code?: string
  ) {
    super(message);
    this.name = 'APIError';
  }
}

export async function fetchAPI<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  try {
    const response = await fetch(endpoint, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers
      }
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new APIError(
        error.message || 'Request failed',
        response.status,
        error.code
      );
    }
    
    return response.json();
  } catch (error) {
    if (error instanceof APIError) {
      throw error;
    }
    
    // Network error
    throw new APIError(
      'Network error. Please check your connection.',
      0,
      'NETWORK_ERROR'
    );
  }
}

// Usage with error handling
async function loadProducts() {
  try {
    const products = await fetchAPI<Product[]>('/api/products');
    return products;
  } catch (error) {
    if (error instanceof APIError) {
      if (error.statusCode === 404) {
        return [];
      }
      
      // Show user-friendly error
      toast.error(error.message);
    }
    
    throw error;
  }
}
```

### Payment Error Handling

```typescript
// lib/payment.ts
export async function processPayment(
  paymentData: PaymentData
): Promise<PaymentResult> {
  try {
    const result = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/order/confirmation`
      }
    });
    
    if (result.error) {
      // Payment failed
      throw new PaymentError(
        result.error.message || 'Payment failed',
        result.error.code
      );
    }
    
    return { success: true, paymentIntent: result.paymentIntent };
  } catch (error) {
    if (error instanceof PaymentError) {
      // Handle specific payment errors
      switch (error.code) {
        case 'card_declined':
          return { 
            success: false, 
            error: 'Your card was declined. Please try another payment method.' 
          };
        case 'insufficient_funds':
          return { 
            success: false, 
            error: 'Insufficient funds. Please try another card.' 
          };
        default:
          return { 
            success: false, 
            error: 'Payment failed. Please try again.' 
          };
      }
    }
    
    throw error;
  }
}
```

### Form Validation

```typescript
// lib/validation.ts
import { z } from 'zod';

export const checkoutFormSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().regex(/^[0-9]{10}$/, 'Phone must be 10 digits'),
  address: z.object({
    line1: z.string().min(5, 'Address is required'),
    line2: z.string().optional(),
    city: z.string().min(2, 'City is required'),
    state: z.string().min(2, 'State is required'),
    postalCode: z.string().regex(/^[0-9]{6}$/, 'Invalid postal code')
  })
});

export type CheckoutFormData = z.infer<typeof checkoutFormSchema>;

// Usage in form
function CheckoutForm() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const handleSubmit = (data: unknown) => {
    try {
      const validated = checkoutFormSchema.parse(data);
      // Proceed with validated data
      processCheckout(validated);
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors: Record<string, string> = {};
        error.errors.forEach(err => {
          if (err.path) {
            fieldErrors[err.path.join('.')] = err.message;
          }
        });
        setErrors(fieldErrors);
      }
    }
  };
  
  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields with error display */}
    </form>
  );
}
```

## Testing Strategy

### Testing Pyramid

```
                    /\
                   /  \
                  / E2E \
                 /  Tests \
                /----------\
               /            \
              /  Integration \
             /     Tests      \
            /------------------\
           /                    \
          /    Unit Tests +      \
         /   Property Tests       \
        /________________________\
```

### Unit Testing

**Framework**: Vitest (faster than Jest, native ESM support)

```typescript
// __tests__/stores/useCartStore.test.ts
import { renderHook, act } from '@testing-library/react';
import { useCartStore } from '@/stores/useCartStore';

describe('useCartStore', () => {
  beforeEach(() => {
    // Reset store before each test
    useCartStore.setState({ items: [] });
  });
  
  it('should add item to cart', () => {
    const { result } = renderHook(() => useCartStore());
    
    const product = {
      id: 'test-1',
      name: 'Test Tshirt',
      price: 1999,
      images: [{ url: '/test.jpg', alt: 'Test' }]
    };
    
    act(() => {
      result.current.addItem(product, { color: 'sand', size: 'M' });
    });
    
    expect(result.current.items).toHaveLength(1);
    expect(result.current.items[0].name).toBe('Test Tshirt');
    expect(result.current.itemCount).toBe(1);
  });
  
  it('should increment quantity for existing item', () => {
    const { result } = renderHook(() => useCartStore());
    
    const product = {
      id: 'test-1',
      name: 'Test Tshirt',
      price: 1999,
      images: [{ url: '/test.jpg', alt: 'Test' }]
    };
    
    act(() => {
      result.current.addItem(product, { color: 'sand', size: 'M' });
      result.current.addItem(product, { color: 'sand', size: 'M' });
    });
    
    expect(result.current.items).toHaveLength(1);
    expect(result.current.items[0].quantity).toBe(2);
    expect(result.current.itemCount).toBe(2);
  });
  
  it('should calculate total correctly', () => {
    const { result } = renderHook(() => useCartStore());
    
    const product = {
      id: 'test-1',
      name: 'Test Tshirt',
      price: 1999,
      images: [{ url: '/test.jpg', alt: 'Test' }]
    };
    
    act(() => {
      result.current.addItem(product, { color: 'sand', size: 'M' });
      result.current.addItem(product, { color: 'sand', size: 'M' });
    });
    
    expect(result.current.subtotal).toBe(3998);
    expect(result.current.total).toBe(4098); // subtotal + ₹100 shipping
  });
});
```

### Component Testing

```typescript
// __tests__/components/ProductCard.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { ProductCard } from '@/components/ProductCard';

describe('ProductCard', () => {
  const mockProduct = {
    id: 'test-1',
    name: 'Premium Tshirt',
    price: 1999,
    images: [{ url: '/test.jpg', alt: 'Test' }],
    colors: [{ name: 'Sand', slug: 'sand', hex: '#d8c3a5' }],
    slug: 'premium-tshirt'
  };
  
  it('should render product information', () => {
    render(<ProductCard product={mockProduct} />);
    
    expect(screen.getByText('Premium Tshirt')).toBeInTheDocument();
    expect(screen.getByText('₹1,999')).toBeInTheDocument();
  });
  
  it('should navigate to product page on click', () => {
    const { container } = render(<ProductCard product={mockProduct} />);
    const card = container.firstChild as HTMLElement;
    
    fireEvent.click(card);
    
    // Check navigation (with Next.js router mock)
    expect(mockRouter.push).toHaveBeenCalledWith('/product/premium-tshirt');
  });
  
  it('should display color swatches', () => {
    render(<ProductCard product={mockProduct} />);
    
    const swatches = screen.getAllByRole('button', { name: /color/i });
    expect(swatches).toHaveLength(mockProduct.colors.length);
  });
});
```

### Integration Testing

```typescript
// __tests__/integration/checkout-flow.test.tsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { CartPage } from '@/app/cart/page';
import { CheckoutPage } from '@/app/checkout/page';

describe('Checkout Flow', () => {
  it('should complete full checkout process', async () => {
    // 1. Add item to cart
    const { result } = renderHook(() => useCartStore());
    act(() => {
      result.current.addItem(mockProduct, { color: 'sand', size: 'M' });
    });
    
    // 2. Navigate to cart
    render(<CartPage />);
    expect(screen.getByText('Premium Tshirt')).toBeInTheDocument();
    
    // 3. Proceed to checkout
    const checkoutButton = screen.getByText('Proceed to Checkout');
    fireEvent.click(checkoutButton);
    
    // 4. Fill checkout form
    render(<CheckoutPage />);
    fireEvent.change(screen.getByLabelText('Name'), { 
      target: { value: 'John Doe' } 
    });
    fireEvent.change(screen.getByLabelText('Email'), { 
      target: { value: 'john@example.com' } 
    });
    // ... fill other fields
    
    // 5. Submit payment
    const payButton = screen.getByText('Pay Now');
    fireEvent.click(payButton);
    
    // 6. Verify success
    await waitFor(() => {
      expect(screen.getByText('Order Confirmed')).toBeInTheDocument();
    });
  });
});
```

### E2E Testing

**Framework**: Playwright

```typescript
// e2e/product-purchase.spec.ts
import { test, expect } from '@playwright/test';

test('complete product purchase flow', async ({ page }) => {
  // 1. Navigate to homepage
  await page.goto('/');
  await expect(page.locator('h1')).toContainText('WEAR & WARD');
  
  // 2. Browse collection
  await page.click('text=Shop Collection');
  await expect(page).toHaveURL('/collection');
  
  // 3. Select product
  await page.click('.product-card:first-child');
  await expect(page).toHaveURL(/\/product\/.+/);
  
  // 4. Wait for 3D model to load
  await page.waitForSelector('canvas', { timeout: 5000 });
  
  // 5. Select variant
  await page.click('[data-color="sand"]');
  await page.click('[data-size="M"]');
  
  // 6. Add to cart
  await page.click('text=Add to Cart');
  await expect(page.locator('.cart-badge')).toContainText('1');
  
  // 7. Go to cart
  await page.click('.cart-icon');
  await expect(page).toHaveURL('/cart');
  
  // 8. Proceed to checkout
  await page.click('text=Proceed to Checkout');
  await expect(page).toHaveURL('/checkout');
  
  // 9. Fill shipping info
  await page.fill('[name="name"]', 'Test User');
  await page.fill('[name="email"]', 'test@example.com');
  await page.fill('[name="phone"]', '9876543210');
  await page.fill('[name="address.line1"]', '123 Test Street');
  await page.fill('[name="address.city"]', 'Mumbai');
  await page.fill('[name="address.state"]', 'Maharashtra');
  await page.fill('[name="address.postalCode"]', '400001');
  
  // 10. Complete payment (test mode)
  await page.click('text=Pay Now');
  
  // 11. Verify confirmation
  await expect(page).toHaveURL(/\/order\/confirmation/);
  await expect(page.locator('h1')).toContainText('Order Confirmed');
});

test('3D viewer interactions', async ({ page }) => {
  await page.goto('/product/premium-tshirt');
  
  // Wait for 3D model
  const canvas = await page.waitForSelector('canvas');
  
  // Test rotation
  await canvas.hover();
  await page.mouse.down();
  await page.mouse.move(100, 0);
  await page.mouse.up();
  
  // Test zoom
  await canvas.hover();
  await page.mouse.wheel(0, -100);
  
  // Verify model is still visible
  await expect(canvas).toBeVisible();
});
```

### Performance Testing

```typescript
// __tests__/performance/lighthouse.test.ts
import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';

describe('Lighthouse Performance', () => {
  it('should meet performance targets', async () => {
    const chrome = await chromeLauncher.launch({ chromeFlags: ['--headless'] });
    
    const options = {
      logLevel: 'info',
      output: 'json',
      port: chrome.port
    };
    
    const runnerResult = await lighthouse('http://localhost:3000', options);
    const scores = runnerResult.lhr.categories;
    
    expect(scores.performance.score).toBeGreaterThan(0.85);
    expect(scores.accessibility.score).toBeGreaterThan(0.90);
    expect(scores['best-practices'].score).toBeGreaterThan(0.90);
    
    await chrome.kill();
  });
});
```

