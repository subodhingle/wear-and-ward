'use client';

/**
 * Performance monitoring utilities for tracking Core Web Vitals and 3D performance
 * 
 * Requirements: 15.1, 15.2
 * 
 * - Tracks Lighthouse performance metrics
 * - Monitors 3D model load times
 * - Reports Core Web Vitals (LCP, FID, CLS)
 * - Integrates with analytics
 */

// Core Web Vitals thresholds
const THRESHOLDS = {
  LCP: 2500, // Largest Contentful Paint (ms)
  INP: 200,  // Interaction to Next Paint (ms)
  CLS: 0.1,  // Cumulative Layout Shift
  FCP: 1800, // First Contentful Paint (ms)
  TTI: 3800, // Time to Interactive (ms)
};

interface PerformanceMetric {
  name: string;
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  timestamp: number;
}

interface WebVitalsMetric {
  id: string;
  name: 'CLS' | 'FCP' | 'INP' | 'LCP' | 'TTFB';
  value: number;
  delta: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  entries: PerformanceEntry[];
}

/**
 * Get performance rating based on thresholds
 */
function getPerformanceRating(name: string, value: number): 'good' | 'needs-improvement' | 'poor' {
  switch (name) {
    case 'LCP':
      return value <= 2500 ? 'good' : value <= 4000 ? 'needs-improvement' : 'poor';
    case 'INP':
      return value <= 200 ? 'good' : value <= 500 ? 'needs-improvement' : 'poor';
    case 'CLS':
      return value <= 0.1 ? 'good' : value <= 0.25 ? 'needs-improvement' : 'poor';
    case 'FCP':
      return value <= 1800 ? 'good' : value <= 3000 ? 'needs-improvement' : 'poor';
    case 'TTI':
      return value <= 3800 ? 'good' : value <= 7300 ? 'needs-improvement' : 'poor';
    default:
      return 'good';
  }
}

/**
 * Report Web Vitals to analytics
 */
export function reportWebVitals(metric: WebVitalsMetric) {
  const rating = getPerformanceRating(metric.name, metric.value);
  
  // Log to console in development
  if (process.env.NODE_ENV === 'development') {
    console.log(`[Performance] ${metric.name}: ${metric.value}ms (${rating})`);
  }
  
  // Send to Google Analytics if available
  if (typeof window !== 'undefined' && (window as any).gtag) {
    (window as any).gtag('event', metric.name, {
      event_category: 'Web Vitals',
      event_label: metric.id,
      value: Math.round(metric.value),
      custom_map: { metric_rating: rating },
      non_interaction: true,
    });
  }
  
  // Send to custom analytics endpoint
  if (typeof window !== 'undefined') {
    fetch('/api/analytics/web-vitals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: metric.name,
        value: metric.value,
        rating,
        timestamp: Date.now(),
        url: window.location.pathname,
        userAgent: navigator.userAgent,
      }),
    }).catch(console.error);
  }
}

/**
 * Track 3D model loading performance
 */
export function track3DLoadTime(modelUrl: string, loadTime: number, fileSize?: number) {
  const rating = getPerformanceRating('3D_LOAD', loadTime);
  
  if (process.env.NODE_ENV === 'development') {
    console.log(`[3D Performance] Model loaded: ${modelUrl} in ${loadTime}ms (${rating})`);
  }
  
  // Send to analytics
  if (typeof window !== 'undefined' && (window as any).gtag) {
    (window as any).gtag('event', '3d_model_load', {
      event_category: '3D Performance',
      event_label: modelUrl,
      value: Math.round(loadTime),
      custom_map: { 
        model_size: fileSize,
        load_rating: rating 
      },
    });
  }
}

/**
 * Track page load performance
 */
export function trackPageLoad() {
  if (typeof window === 'undefined') return;
  
  // Wait for page to be fully loaded
  window.addEventListener('load', () => {
    // Use Performance API to get navigation timing
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    
    if (navigation) {
      const metrics = {
        // Time to First Byte
        ttfb: navigation.responseStart - navigation.requestStart,
        // DOM Content Loaded
        domContentLoaded: navigation.domContentLoadedEventEnd - navigation.fetchStart,
        // Full page load
        loadComplete: navigation.loadEventEnd - navigation.fetchStart,
        // DNS lookup time
        dnsLookup: navigation.domainLookupEnd - navigation.domainLookupStart,
        // TCP connection time
        tcpConnection: navigation.connectEnd - navigation.connectStart,
        // Server response time
        serverResponse: navigation.responseEnd - navigation.responseStart,
      };
      
      Object.entries(metrics).forEach(([name, value]) => {
        if (value > 0) {
          const rating = getPerformanceRating(name.toUpperCase(), value);
          
          if (process.env.NODE_ENV === 'development') {
            console.log(`[Performance] ${name}: ${value}ms (${rating})`);
          }
          
          // Send to analytics
          if ((window as any).gtag) {
            (window as any).gtag('event', name, {
              event_category: 'Page Performance',
              value: Math.round(value),
              custom_map: { rating },
            });
          }
        }
      });
    }
  });
}

/**
 * Monitor resource loading performance
 */
export function trackResourceLoading() {
  if (typeof window === 'undefined') return;
  
  // Monitor resource timing
  const observer = new PerformanceObserver((list) => {
    list.getEntries().forEach((entry) => {
      if (entry.entryType === 'resource') {
        const resource = entry as PerformanceResourceTiming;
        
        // Track 3D model files specifically
        if (resource.name.includes('.glb') || resource.name.includes('.gltf')) {
          const loadTime = resource.responseEnd - resource.startTime;
          track3DLoadTime(resource.name, loadTime, resource.transferSize);
        }
        
        // Track large images
        if (resource.name.match(/\.(jpg|jpeg|png|webp|avif)$/i) && resource.transferSize > 100000) {
          const loadTime = resource.responseEnd - resource.startTime;
          
          if (process.env.NODE_ENV === 'development') {
            console.log(`[Image Performance] ${resource.name}: ${loadTime}ms, ${Math.round(resource.transferSize / 1024)}KB`);
          }
        }
      }
    });
  });
  
  observer.observe({ entryTypes: ['resource'] });
}

/**
 * Performance budget checker
 */
export function checkPerformanceBudget() {
  if (typeof window === 'undefined') return;
  
  const budget = {
    maxBundleSize: 500 * 1024, // 500KB
    maxImageSize: 200 * 1024,  // 200KB
    max3DModelSize: 2 * 1024 * 1024, // 2MB
    maxLoadTime: 3000, // 3 seconds
  };
  
  // Check bundle sizes
  const observer = new PerformanceObserver((list) => {
    list.getEntries().forEach((entry) => {
      if (entry.entryType === 'resource') {
        const resource = entry as PerformanceResourceTiming;
        
        // Check JavaScript bundles
        if (resource.name.includes('.js') && resource.transferSize > budget.maxBundleSize) {
          console.warn(`[Performance Budget] Large JS bundle: ${resource.name} (${Math.round(resource.transferSize / 1024)}KB)`);
        }
        
        // Check images
        if (resource.name.match(/\.(jpg|jpeg|png|webp|avif)$/i) && resource.transferSize > budget.maxImageSize) {
          console.warn(`[Performance Budget] Large image: ${resource.name} (${Math.round(resource.transferSize / 1024)}KB)`);
        }
        
        // Check 3D models
        if (resource.name.includes('.glb') && resource.transferSize > budget.max3DModelSize) {
          console.warn(`[Performance Budget] Large 3D model: ${resource.name} (${Math.round(resource.transferSize / 1024 / 1024)}MB)`);
        }
      }
    });
  });
  
  observer.observe({ entryTypes: ['resource'] });
}

/**
 * Initialize performance monitoring
 */
export function initPerformanceMonitoring() {
  if (typeof window === 'undefined') return;
  
  // Track page load metrics
  trackPageLoad();
  
  // Monitor resource loading
  trackResourceLoading();
  
  // Check performance budgets
  if (process.env.NODE_ENV === 'development') {
    checkPerformanceBudget();
  }
  
  // Track Core Web Vitals
  import('web-vitals').then(({ onCLS, onFCP, onINP, onLCP, onTTFB }) => {
    onCLS(reportWebVitals);
    onFCP(reportWebVitals);
    onINP(reportWebVitals);
    onLCP(reportWebVitals);
    onTTFB(reportWebVitals);
  }).catch(console.error);
}

/**
 * Generate performance report
 */
export function generatePerformanceReport(): Promise<PerformanceMetric[]> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') {
      resolve([]);
      return;
    }
    
    const metrics: PerformanceMetric[] = [];
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    
    if (navigation) {
      // Core timing metrics
      const timingMetrics = [
        { name: 'TTFB', value: navigation.responseStart - navigation.requestStart },
        { name: 'FCP', value: navigation.domContentLoadedEventEnd - navigation.fetchStart },
        { name: 'Load', value: navigation.loadEventEnd - navigation.fetchStart },
      ];
      
      timingMetrics.forEach(({ name, value }) => {
        if (value > 0) {
          metrics.push({
            name,
            value,
            rating: getPerformanceRating(name, value),
            timestamp: Date.now(),
          });
        }
      });
    }
    
    resolve(metrics);
  });
}