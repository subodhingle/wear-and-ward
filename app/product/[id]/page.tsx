'use client';

/**
 * Product Detail Page — dynamic route for individual product pages.
 *
 * Requirements: 6.1, 6.9, 7.1–7.7, 8.1–8.5, 23.1–23.6
 *
 * - Fetches product by slug/ID from URL param
 * - Responsive two-column layout (desktop): left = viewer + gallery, right = info + selectors
 * - Mobile: single column, stacked
 * - Uses useProductStore for selectedColor / selectedSize state
 * - Resets selection on unmount
 * - Integrates real ProductViewer3D, ProductImageGallery, VariantSelector, AddToCartButton
 */

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { loadProducts } from '@/lib/products';
import { useProductStore } from '@/stores/useProductStore';
import ProductImageGallery from '@/components/product/ProductImageGallery';
import VariantSelector from '@/components/product/VariantSelector';
import AddToCartButton from '@/components/product/AddToCartButton';
import type { Product } from '@/types';

// Dynamically import the 3D viewer to avoid SSR issues with Three.js
const ProductViewer3D = dynamic(
  () => import('@/components/3d/ProductViewer3D'),
  {
    ssr: false,
    loading: () => (
      <div
        className="w-full aspect-square rounded-sm bg-brand-primary/10 flex items-center justify-center"
        aria-label="Loading 3D viewer"
        role="img"
      >
        <div className="flex flex-col items-center gap-3">
          <div className="relative w-12 h-12">
            <div className="absolute inset-0 rounded-full border-2 border-brand-primary/20" />
            <div className="absolute inset-0 rounded-full border-2 border-t-brand-primary border-r-transparent border-b-transparent border-l-transparent animate-spin" />
          </div>
          <span className="font-sans text-sm text-brand-primary/50">Loading 3D viewer…</span>
        </div>
      </div>
    ),
  }
);

// ============================================================
// Loading Skeleton
// ============================================================

function ProductDetailSkeleton() {
  return (
    <div className="animate-pulse" aria-label="Loading product" aria-busy="true">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 lg:gap-16">
        {/* Left column skeleton */}
        <div className="space-y-4">
          <div className="w-full aspect-square bg-brand-secondary/20 rounded-sm" />
          <div className="w-full aspect-[4/5] bg-brand-secondary/20 rounded-sm" />
        </div>
        {/* Right column skeleton */}
        <div className="space-y-6 pt-2">
          <div className="space-y-3">
            <div className="h-4 bg-brand-secondary/20 rounded w-1/4" />
            <div className="h-10 bg-brand-secondary/20 rounded w-3/4" />
            <div className="h-7 bg-brand-secondary/20 rounded w-1/3" />
          </div>
          <div className="h-20 bg-brand-secondary/20 rounded" />
          <div className="space-y-3">
            <div className="h-4 bg-brand-secondary/20 rounded w-1/5" />
            <div className="flex gap-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="w-9 h-9 rounded-full bg-brand-secondary/20" />
              ))}
            </div>
          </div>
          <div className="h-14 bg-brand-secondary/20 rounded" />
        </div>
      </div>
    </div>
  );
}

// ============================================================
// Product Not Found
// ============================================================

function ProductNotFound() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="py-24 text-center"
      role="main"
      aria-labelledby="not-found-heading"
    >
      <p className="font-sans text-sm text-brand-primary/40 tracking-[0.2em] uppercase mb-4">
        404 — Not Found
      </p>
      <h1
        id="not-found-heading"
        className="font-serif text-3xl md:text-4xl text-brand-primary mb-4"
      >
        Product Not Found
      </h1>
      <p className="font-sans text-base text-brand-primary/60 mb-8 max-w-md mx-auto">
        We couldn&apos;t find the product you&apos;re looking for. It may have been removed or
        the link might be incorrect.
      </p>
      <Link
        href="/collection"
        className="btn-primary inline-flex items-center gap-2 min-h-[44px] min-w-[44px]"
        aria-label="Back to collection"
      >
        ← Back to Collection
      </Link>
    </motion.div>
  );
}

// ============================================================
// Feature icon map
// ============================================================

const FEATURE_ICONS: Record<string, string> = {
  snowflake: '❄️',
  wind: '💨',
  droplets: '💧',
  sparkles: '✨',
  star: '⭐',
};

// ============================================================
// Main Page Component
// ============================================================

export default function ProductDetailPage() {
  const params = useParams();
  const slug =
    typeof params?.id === 'string'
      ? params.id
      : Array.isArray(params?.id)
      ? params.id[0]
      : '';

  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const { selectedColor, selectedSize, setSelectedColor, setSelectedSize, resetSelection } =
    useProductStore();

  // Load products on mount
  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    loadProducts()
      .then((data) => {
        if (!cancelled) {
          setProducts(data);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        console.error('Failed to load products:', err);
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Reset variant selection on unmount
  useEffect(() => {
    return () => {
      resetSelection();
    };
  }, [resetSelection]);

  // Find product by slug or id
  const product = products.find((p) => p.slug === slug || p.id === slug) ?? null;

  // Derive the active color variant for the 3D viewer
  // Default to the first available color if none selected
  const activeColorVariant =
    (selectedColor as 'sand' | 'moss' | 'carbon' | null) ??
    (product?.colors[0]?.slug as 'sand' | 'moss' | 'carbon' | undefined) ??
    'sand';

  // Fallback image: first product image or a placeholder
  const fallbackImage =
    product?.images[0]?.url ?? '/images/hero-fallback.jpg';

  return (
    <main className="bg-white min-h-screen" aria-label="Product detail page">
      <div className="container-brand py-8 md:py-12 lg:py-16">
        {/* Breadcrumb navigation */}
        <nav
          className="mb-8 flex items-center gap-2 font-sans text-sm text-brand-primary/50"
          aria-label="Breadcrumb"
        >
          <Link
            href="/"
            className="hover:text-brand-primary transition-colors min-h-[44px] min-w-[44px] flex items-center"
          >
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            href="/collection"
            className="hover:text-brand-primary transition-colors min-h-[44px] min-w-[44px] flex items-center"
          >
            Collection
          </Link>
          {product && (
            <>
              <span aria-hidden="true">/</span>
              <span className="text-brand-primary" aria-current="page">
                {product.name}
              </span>
            </>
          )}
        </nav>

        {/* Content */}
        {isLoading ? (
          <ProductDetailSkeleton />
        ) : !product ? (
          <ProductNotFound />
        ) : (
          <motion.article
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            aria-labelledby="product-name"
          >
            {/* Two-column grid: left = viewer + gallery, right = info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 lg:gap-16">
              {/* ── Left column ── */}
              <div className="space-y-6">
                {/* 3D Viewer (Req 6.1–6.9) */}
                <section aria-label="3D product viewer">
                  <ProductViewer3D
                    modelUrl={product.model3d.glbUrl}
                    colorVariant={activeColorVariant}
                    fallbackImage={fallbackImage}
                    fallbackAlt={`${product.name} product image`}
                  />
                </section>

                {/* Image Gallery (Req 23.1–23.6) */}
                <section aria-label="Product image gallery">
                  <ProductImageGallery
                    images={product.images}
                    productName={product.name}
                  />
                </section>
              </div>

              {/* ── Right column ── */}
              <div className="space-y-6 md:pt-2">
                {/* Category label */}
                <p className="font-sans text-xs text-brand-primary/50 tracking-[0.25em] uppercase">
                  {product.category}
                </p>

                {/* Product name */}
                <h1
                  id="product-name"
                  className="font-serif text-3xl md:text-4xl lg:text-5xl text-brand-primary leading-tight"
                >
                  {product.name}
                </h1>

                {/* Description */}
                <p className="font-sans text-base text-brand-primary/70 leading-relaxed">
                  {product.description}
                </p>

                {/* Divider */}
                <hr className="border-brand-primary/10" />

                {/* Variant Selector (Req 7.1–7.7) */}
                <section aria-label="Select variant">
                  <VariantSelector
                    colors={product.colors}
                    sizes={product.sizes}
                    variants={product.variants}
                    selectedColor={selectedColor}
                    selectedSize={selectedSize}
                    price={product.price}
                    currency={product.currency}
                    onColorChange={setSelectedColor}
                    onSizeChange={setSelectedSize}
                  />
                </section>

                {/* Add to Cart (Req 8.1–8.5) */}
                <section aria-label="Add to cart">
                  <AddToCartButton
                    product={product}
                    selectedColor={selectedColor}
                    selectedSize={selectedSize}
                  />
                </section>

                {/* Divider */}
                <hr className="border-brand-primary/10" />

                {/* Features */}
                {product.features.length > 0 && (
                  <section aria-label="Product features">
                    <h2 className="font-serif text-lg text-brand-primary mb-4">
                      Features
                    </h2>
                    <ul className="space-y-3" role="list">
                      {product.features.map((feature) => (
                        <li key={feature.title} className="flex items-start gap-3">
                          <span
                            className="text-lg flex-shrink-0 mt-0.5"
                            aria-hidden="true"
                          >
                            {FEATURE_ICONS[feature.icon] ?? '•'}
                          </span>
                          <div>
                            <p className="font-sans text-sm font-medium text-brand-primary">
                              {feature.title}
                            </p>
                            <p className="font-sans text-sm text-brand-primary/60 mt-0.5">
                              {feature.description}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {/* Divider */}
                <hr className="border-brand-primary/10" />

                {/* Fabric composition */}
                <section aria-label="Fabric and care information">
                  <h2 className="font-serif text-lg text-brand-primary mb-3">
                    Fabric &amp; Care
                  </h2>
                  <p className="font-sans text-sm text-brand-primary/70 mb-3">
                    <span className="font-medium text-brand-primary">Composition: </span>
                    {product.fabricComposition}
                  </p>
                  {product.careInstructions.length > 0 && (
                    <ul className="space-y-1" aria-label="Care instructions">
                      {product.careInstructions.map((instruction, i) => (
                        <li
                          key={i}
                          className="font-sans text-sm text-brand-primary/60 flex items-center gap-2"
                        >
                          <span
                            className="w-1 h-1 rounded-full bg-brand-primary/30 flex-shrink-0"
                            aria-hidden="true"
                          />
                          {instruction}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </div>
            </div>
          </motion.article>
        )}
      </div>
    </main>
  );
}
