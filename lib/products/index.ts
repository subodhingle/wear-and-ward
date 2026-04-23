import type {
  Product,
  ProductConfig,
  ProductConfigItem,
  Color,
  Size,
  ProductImage,
  Model3D,
  Feature,
} from '../../types';
import { validateProductConfig } from '../validation';

// Static import works in both Next.js server and client contexts
// (resolveJsonModule: true is already set in tsconfig.json)
import productsData from '../../public/data/products.json';

// ============================================================
// Feature metadata map
// ============================================================

const FEATURE_META: Record<string, { icon: string; description: string }> = {
  'Cooling Comfort': {
    icon: 'snowflake',
    description:
      'Engineered airflow channels keep you cool even in peak Indian summer heat.',
  },
  Breathable: {
    icon: 'wind',
    description:
      'Open-weave cotton-tencel blend allows maximum air circulation throughout the day.',
  },
  'Moisture Wicking': {
    icon: 'droplets',
    description:
      'Draws sweat away from the skin and disperses it rapidly so you stay dry and fresh.',
  },
  'Bio-washed Softness': {
    icon: 'sparkles',
    description:
      'Bio-wash treatment removes surface fibres for an ultra-soft, lived-in feel from day one.',
  },
};

// ============================================================
// loadProductConfig
// ============================================================

/**
 * Loads and validates the products.json configuration.
 * Uses a static import so it works in both server and client contexts.
 */
export async function loadProductConfig(): Promise<ProductConfig> {
  const result = validateProductConfig(productsData);
  if (!result.success) {
    throw new Error(`Invalid product configuration: ${result.error}`);
  }
  return result.data;
}

// ============================================================
// parseProduct
// ============================================================

/**
 * Parses a single ProductConfigItem into a full Product object by
 * resolving color slugs and size names against the shared config
 * definitions.
 */
export function parseProduct(
  item: ProductConfigItem,
  config: ProductConfig
): Product {
  // Resolve colors
  const colors: Color[] = item.colors.map((slug) => {
    const def = config.colors.find((c) => c.slug === slug);
    if (!def) {
      throw new Error(
        `Product "${item.id}" references unknown color slug "${slug}"`
      );
    }
    // The ColorSchema / Color type uses specific literal unions; cast safely
    return {
      name: def.name as Color['name'],
      hex: def.hex,
      slug: def.slug as Color['slug'],
    };
  });

  // Resolve sizes
  const sizes: Size[] = item.sizes.map((sizeName) => {
    const def = config.sizes.find((s) => s.name === sizeName);
    if (!def) {
      throw new Error(
        `Product "${item.id}" references unknown size "${sizeName}"`
      );
    }
    return {
      name: def.name as Size['name'],
      measurements: { ...def.measurements },
    };
  });

  // Map image strings to ProductImage objects with descriptive alt text
  const images: ProductImage[] = item.images.map((url, index) => {
    // Extract color from filename if possible (e.g., "sand-1.jpg" -> "sand")
    const filename = url.split('/').pop() || '';
    const colorMatch = filename.match(/^(sand|moss|carbon)/i);
    const colorName = colorMatch ? colorMatch[1] : '';
    
    // Generate descriptive alt text
    let altText = item.name;
    if (colorName) {
      const colorDef = config.colors.find(c => c.slug.toLowerCase() === colorName.toLowerCase());
      if (colorDef) {
        altText += ` in ${colorDef.name}`;
      }
    }
    
    // Add view number for multiple images
    if (item.images.length > 1) {
      altText += `, lifestyle view ${index + 1}`;
    } else {
      altText += ', product lifestyle image';
    }
    
    return {
      url,
      alt: altText,
      type: 'lifestyle' as const,
      order: index,
    };
  });

  // Map model3d string to Model3D object with sensible defaults
  const model3d: Model3D = {
    glbUrl: item.model3d,
    fileSize: 1_500_000, // 1.5 MB default placeholder
    polygonCount: 15_000,
    textureResolution: 2048,
    dracoCompressed: true,
  };

  // Map feature strings to Feature objects
  const features: Feature[] = item.features.map((title) => {
    const meta = FEATURE_META[title] ?? {
      icon: 'star',
      description: title,
    };
    return { icon: meta.icon, title, description: meta.description };
  });

  return {
    id: item.id,
    name: item.name,
    slug: item.slug,
    description: item.description,
    price: item.price,
    currency: 'INR',
    images,
    model3d,
    colors,
    sizes,
    variants: item.variants.map((v) => ({ ...v })),
    features,
    fabricComposition: '60% Cotton, 40% Tencel',
    careInstructions: [
      'Machine wash cold (30°C)',
      'Do not bleach',
      'Tumble dry low',
      'Iron on low heat',
      'Do not dry clean',
    ],
    category: 'tshirt',
    tags: ['oversized', 'streetwear', 'sustainable', 'india'],
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  };
}

// ============================================================
// parseProducts
// ============================================================

/**
 * Parses all ProductConfigItems in a ProductConfig into full Product objects.
 */
export function parseProducts(config: ProductConfig): Product[] {
  return config.products.map((item) => parseProduct(item, config));
}

// ============================================================
// loadProducts
// ============================================================

/**
 * Convenience function: loads the product config and parses it into
 * full Product objects in a single call.
 */
export async function loadProducts(): Promise<Product[]> {
  const config = await loadProductConfig();
  return parseProducts(config);
}
