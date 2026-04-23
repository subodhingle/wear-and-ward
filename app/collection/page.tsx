'use client';

/**
 * Collection page — displays all products in a responsive grid with filtering.
 *
 * Requirements: 4.1, 4.6, 5.1–5.7
 *
 * - Responsive grid: 3 columns desktop, 1 column mobile
 * - FilterBar with color and size multi-select (AND logic)
 * - Filter state synced to URL search params
 * - "No products found" message when no matches
 * - Lazy loading for images beyond first 6 products
 */

import { useEffect, useState, useCallback, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import FilterBar from '@/components/product/FilterBar';
import ProductCard from '@/components/product/ProductCard';
import { StaggerContainer, StaggerItem } from '@/components/ui/StaggerContainer';
import { loadProducts } from '@/lib/products';
import { filterProducts } from '@/lib/utils/filterProducts';
import type { Product, FilterState } from '@/types';

// ---------------------------------------------------------------------------
// Skeleton loader for product cards
// ---------------------------------------------------------------------------

function ProductCardSkeleton() {
  return (
    <div className="animate-pulse" aria-hidden="true">
      <div className="w-full aspect-[3/4] bg-brand-secondary/20 rounded-sm" />
      <div className="mt-4 space-y-2">
        <div className="h-5 bg-brand-secondary/20 rounded w-3/4" />
        <div className="h-4 bg-brand-secondary/20 rounded w-1/3" />
        <div className="flex gap-2 mt-1">
          <div className="w-4 h-4 rounded-full bg-brand-secondary/20" />
          <div className="w-4 h-4 rounded-full bg-brand-secondary/20" />
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Inner component — reads search params (must be inside Suspense)
// ---------------------------------------------------------------------------

function CollectionContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Initialise filters from URL params
  const [filters, setFilters] = useState<FilterState>(() => {
    const colorParam = searchParams.get('color');
    const sizeParam = searchParams.get('size');
    return {
      colors: colorParam ? colorParam.split(',').filter(Boolean) : [],
      sizes: sizeParam ? sizeParam.split(',').filter(Boolean) : [],
    };
  });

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

  // Sync filter changes to URL params — Req 5.3, 5.4
  const handleFilterChange = useCallback(
    (newFilters: FilterState) => {
      setFilters(newFilters);

      const params = new URLSearchParams(searchParams.toString());

      if (newFilters.colors.length > 0) {
        params.set('color', newFilters.colors.join(','));
      } else {
        params.delete('color');
      }

      if (newFilters.sizes.length > 0) {
        params.set('size', newFilters.sizes.join(','));
      } else {
        params.delete('size');
      }

      router.replace(`/collection?${params.toString()}`, { scroll: false });
    },
    [router, searchParams]
  );

  // Apply filters — Req 5.3, 5.4, 5.5
  const filteredProducts = filterProducts(products, filters);

  return (
    <>
      {/* Page header */}
      <div className="mb-8">
        <p className="text-brand-primary/60 text-sm font-sans tracking-[0.2em] uppercase mb-2">
          Wear &amp; Ward
        </p>
        <h1 className="font-serif text-4xl md:text-5xl text-brand-primary">
          The Collection
        </h1>
      </div>

      {/* Filter bar — Req 5.1–5.7 */}
      <FilterBar
        selectedFilters={filters}
        productCount={filteredProducts.length}
        onFilterChange={handleFilterChange}
      />

      {/* Product grid — Req 4.1, 4.6 */}
      <div className="mt-8">
        {isLoading ? (
          /* Skeleton loaders while products load */
          <div
            className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10"
            aria-label="Loading products"
          >
            {Array.from({ length: 3 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          /* Req 5.7 — No products found message */
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="py-24 text-center"
            role="status"
            aria-live="polite"
          >
            <p className="font-serif text-2xl text-brand-primary/60 mb-4">
              No products found matching your filters
            </p>
            <p className="font-sans text-sm text-brand-primary/40">
              Try adjusting or clearing your filters to see more products.
            </p>
          </motion.div>
        ) : (
          /* Product grid — 3 cols desktop, 1 col mobile */
          <AnimatePresence mode="wait">
            <motion.div
              key={JSON.stringify(filters)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              aria-label={`${filteredProducts.length} products`}
            >
              <StaggerContainer
                className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10"
              >
                {filteredProducts.map((product, index) => (
                  <StaggerItem key={product.id}>
                    <ProductCard
                      product={product}
                      index={index}
                    />
                  </StaggerItem>
                ))}
              </StaggerContainer>
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </>
  );
}

// ---------------------------------------------------------------------------
// Page component — wraps content in Suspense for useSearchParams
// ---------------------------------------------------------------------------

export default function CollectionPage() {
  return (
    <section
      className="section-padding bg-white min-h-screen"
      aria-labelledby="collection-heading"
    >
      <div className="container-brand py-12 md:py-16">
        <Suspense
          fallback={
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10 mt-24">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="w-full aspect-[3/4] bg-brand-secondary/20 rounded-sm" />
                  <div className="mt-4 h-5 bg-brand-secondary/20 rounded w-3/4" />
                </div>
              ))}
            </div>
          }
        >
          <CollectionContent />
        </Suspense>
      </div>
    </section>
  );
}
