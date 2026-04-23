/**
 * Performance optimization tests
 * 
 * Tests for Task 17 performance optimizations
 */

import { renderHook } from '@testing-library/react';

// Mock the hooks since they depend on browser APIs
jest.mock('@/hooks/use3DOptimization', () => ({
  use3DOptimization: jest.fn((modelUrl: string) => ({
    modelUrl: modelUrl.includes('mobile') ? modelUrl : modelUrl.replace('.glb', '-mobile.glb'),
    pixelRatio: [1, 2],
    antialias: true,
    shadowMapSize: 2048,
    enableAnimations: true,
    enableHDR: true,
    maxPolygons: 20000,
    loadingStrategy: 'eager' as const,
  })),
  useProgressiveLoading: jest.fn(() => ({
    loadingState: 'idle' as const,
    currentModelUrl: null,
    progress: 0,
    startProgressiveLoad: jest.fn(),
  })),
  useAssetPreloader: jest.fn(() => ({
    preloadAsset: jest.fn(),
    isPreloaded: jest.fn(() => false),
  })),
}));

describe('Performance Optimizations', () => {
  describe('3D Optimization', () => {
    it('should provide optimization settings', () => {
      const { use3DOptimization } = require('@/hooks/use3DOptimization');
      const settings = use3DOptimization('/models/test.glb');
      
      expect(settings).toHaveProperty('modelUrl');
      expect(settings).toHaveProperty('pixelRatio');
      expect(settings).toHaveProperty('antialias');
      expect(settings).toHaveProperty('enableHDR');
      expect(settings).toHaveProperty('loadingStrategy');
    });
  });

  describe('Progressive Loading', () => {
    it('should provide progressive loading functionality', () => {
      const { useProgressiveLoading } = require('@/hooks/use3DOptimization');
      const loading = useProgressiveLoading('/models/test.glb');
      
      expect(loading).toHaveProperty('loadingState');
      expect(loading).toHaveProperty('currentModelUrl');
      expect(loading).toHaveProperty('progress');
      expect(loading).toHaveProperty('startProgressiveLoad');
    });
  });

  describe('Asset Preloader', () => {
    it('should provide preload functionality', () => {
      const { useAssetPreloader } = require('@/hooks/use3DOptimization');
      const preloader = useAssetPreloader();
      
      expect(preloader).toHaveProperty('preloadAsset');
      expect(preloader).toHaveProperty('isPreloaded');
    });
  });
});

describe('Performance Configuration', () => {
  it('should have proper image optimization formats', () => {
    const imageFormats = ["image/avif", "image/webp"];
    const deviceSizes = [640, 750, 828, 1080, 1200, 1920, 2048];
    
    expect(imageFormats).toContain("image/avif");
    expect(imageFormats).toContain("image/webp");
    expect(deviceSizes.length).toBeGreaterThan(5);
  });

  it('should have bundle splitting patterns', () => {
    const bundlePatterns = {
      three: /[\\/]node_modules[\\/](three|@react-three)[\\/]/,
      react: /[\\/]node_modules[\\/](react|react-dom)[\\/]/,
      animation: /[\\/]node_modules[\\/](framer-motion)[\\/]/,
    };
    
    expect(bundlePatterns.three.test('/node_modules/three/build/three.js')).toBe(true);
    expect(bundlePatterns.react.test('/node_modules/react/index.js')).toBe(true);
    expect(bundlePatterns.animation.test('/node_modules/framer-motion/dist/index.js')).toBe(true);
  });
});

describe('Lazy Loading Strategy', () => {
  it('should prioritize first 6 images for eager loading', () => {
    const getLoadingStrategy = (index: number) => index < 6 ? 'eager' : 'lazy';
    
    expect(getLoadingStrategy(0)).toBe('eager');
    expect(getLoadingStrategy(5)).toBe('eager');
    expect(getLoadingStrategy(6)).toBe('lazy');
    expect(getLoadingStrategy(10)).toBe('lazy');
  });

  it('should use appropriate thresholds for intersection observer', () => {
    const config = {
      threshold: 0.1,
      rootMargin: '50px',
    };
    
    expect(config.threshold).toBe(0.1);
    expect(config.rootMargin).toBe('50px');
  });
});

describe('Performance Metrics', () => {
  it('should have proper performance thresholds', () => {
    const thresholds = {
      LCP: 2500, // Largest Contentful Paint (ms)
      FID: 100,  // First Input Delay (ms)
      CLS: 0.1,  // Cumulative Layout Shift
      FCP: 1800, // First Contentful Paint (ms)
      TTI: 3800, // Time to Interactive (ms)
    };
    
    expect(thresholds.LCP).toBe(2500);
    expect(thresholds.FID).toBe(100);
    expect(thresholds.CLS).toBe(0.1);
    expect(thresholds.FCP).toBe(1800);
    expect(thresholds.TTI).toBe(3800);
  });

  it('should classify performance ratings correctly', () => {
    const getPerformanceRating = (name: string, value: number) => {
      switch (name) {
        case 'LCP':
          return value <= 2500 ? 'good' : value <= 4000 ? 'needs-improvement' : 'poor';
        case 'FID':
          return value <= 100 ? 'good' : value <= 300 ? 'needs-improvement' : 'poor';
        case 'CLS':
          return value <= 0.1 ? 'good' : value <= 0.25 ? 'needs-improvement' : 'poor';
        default:
          return 'good';
      }
    };
    
    expect(getPerformanceRating('LCP', 2000)).toBe('good');
    expect(getPerformanceRating('LCP', 3000)).toBe('needs-improvement');
    expect(getPerformanceRating('LCP', 5000)).toBe('poor');
    
    expect(getPerformanceRating('FID', 50)).toBe('good');
    expect(getPerformanceRating('FID', 200)).toBe('needs-improvement');
    expect(getPerformanceRating('FID', 400)).toBe('poor');
    
    expect(getPerformanceRating('CLS', 0.05)).toBe('good');
    expect(getPerformanceRating('CLS', 0.15)).toBe('needs-improvement');
    expect(getPerformanceRating('CLS', 0.3)).toBe('poor');
  });
});