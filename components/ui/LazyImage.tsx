'use client';

/**
 * LazyImage — Lazy loading image component with Intersection Observer
 * 
 * Requirements: 4.7, 15.4
 * 
 * - Lazy loads images beyond the first 6 products
 * - Uses Intersection Observer for viewport detection
 * - Provides smooth loading transitions
 * - Supports responsive image sizes
 */

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';

interface LazyImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  fill?: boolean;
  className?: string;
  sizes?: string;
  priority?: boolean;
  quality?: number;
  placeholder?: 'blur' | 'empty';
  blurDataURL?: string;
  /** Index in a list - first 6 are eager loaded */
  index?: number;
  /** Custom loading threshold (0-1) */
  threshold?: number;
  /** Root margin for intersection observer */
  rootMargin?: string;
  onLoad?: () => void;
  onError?: () => void;
}

export default function LazyImage({
  src,
  alt,
  width,
  height,
  fill = false,
  className = '',
  sizes,
  priority = false,
  quality = 85,
  placeholder = 'empty',
  blurDataURL,
  index = 0,
  threshold = 0.1,
  rootMargin = '50px',
  onLoad,
  onError,
}: LazyImageProps) {
  const [isInView, setIsInView] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const imgRef = useRef<HTMLDivElement>(null);

  // Determine loading strategy based on index
  const shouldEagerLoad = priority || index < 6;
  const loadingStrategy = shouldEagerLoad ? 'eager' : 'lazy';

  useEffect(() => {
    if (shouldEagerLoad) {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      {
        threshold,
        rootMargin,
      }
    );

    if (imgRef.current) {
      observer.observe(imgRef.current);
    }

    return () => observer.disconnect();
  }, [shouldEagerLoad, threshold, rootMargin]);

  const handleLoad = () => {
    setIsLoaded(true);
    onLoad?.();
  };

  const handleError = () => {
    setHasError(true);
    onError?.();
  };

  return (
    <div ref={imgRef} className={`relative ${className}`}>
      <AnimatePresence mode="wait">
        {!isInView ? (
          // Placeholder while not in view
          <motion.div
            key="placeholder"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`bg-brand-secondary/10 ${fill ? 'absolute inset-0' : ''}`}
            style={!fill ? { width, height } : undefined}
          >
            <div className="w-full h-full flex items-center justify-center">
              <div className="w-8 h-8 rounded-full bg-brand-secondary/20" />
            </div>
          </motion.div>
        ) : hasError ? (
          // Error state
          <motion.div
            key="error"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={`bg-brand-secondary/10 flex items-center justify-center ${
              fill ? 'absolute inset-0' : ''
            }`}
            style={!fill ? { width, height } : undefined}
          >
            <div className="text-center">
              <div className="w-8 h-8 mx-auto mb-2 rounded-full bg-red-100 flex items-center justify-center">
                <svg
                  className="w-4 h-4 text-red-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </div>
              <p className="text-xs text-brand-primary/40">Failed to load</p>
            </div>
          </motion.div>
        ) : (
          // Actual image
          <motion.div
            key="image"
            initial={{ opacity: 0 }}
            animate={{ opacity: isLoaded ? 1 : 0.5 }}
            transition={{ duration: 0.3 }}
            className={fill ? 'absolute inset-0' : ''}
          >
            <Image
              src={src}
              alt={alt}
              width={width}
              height={height}
              fill={fill}
              className={`transition-opacity duration-300 ${
                isLoaded ? 'opacity-100' : 'opacity-0'
              }`}
              sizes={sizes}
              loading={loadingStrategy}
              quality={quality}
              placeholder={placeholder}
              blurDataURL={blurDataURL}
              onLoad={handleLoad}
              onError={handleError}
            />
            
            {/* Loading overlay */}
            {!isLoaded && (
              <div className={`absolute inset-0 bg-brand-secondary/5 flex items-center justify-center`}>
                <div className="relative w-6 h-6">
                  <div className="absolute inset-0 rounded-full border-2 border-brand-primary/20" />
                  <div className="absolute inset-0 rounded-full border-2 border-t-brand-primary border-r-transparent border-b-transparent border-l-transparent animate-spin" />
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * Hook for managing lazy loading state across multiple images
 */
export function useLazyImageGrid(totalImages: number, eagerCount: number = 6) {
  const [loadedCount, setLoadedCount] = useState(0);
  const [errorCount, setErrorCount] = useState(0);

  const handleImageLoad = () => {
    setLoadedCount(prev => prev + 1);
  };

  const handleImageError = () => {
    setErrorCount(prev => prev + 1);
  };

  const progress = totalImages > 0 ? (loadedCount / totalImages) * 100 : 0;
  const hasErrors = errorCount > 0;
  const isComplete = loadedCount === totalImages;

  return {
    loadedCount,
    errorCount,
    progress,
    hasErrors,
    isComplete,
    handleImageLoad,
    handleImageError,
  };
}