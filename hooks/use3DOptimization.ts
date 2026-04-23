'use client';

/**
 * use3DOptimization — Hook for optimizing 3D rendering based on device capabilities
 * 
 * Requirements: 6.8, 15.3
 * 
 * - Detects mobile devices and reduces quality accordingly
 * - Provides optimized settings for different device types
 * - Supports progressive loading strategies
 */

import { useEffect, useState } from 'react';

interface OptimizationSettings {
  // Model quality
  modelUrl: string;
  lowResModelUrl?: string;
  
  // Rendering quality
  pixelRatio: [number, number];
  antialias: boolean;
  shadowMapSize: number;
  
  // Performance settings
  enableAnimations: boolean;
  enableHDR: boolean;
  maxPolygons: number;
  
  // Loading strategy
  loadingStrategy: 'eager' | 'lazy' | 'progressive';
}

interface DeviceCapabilities {
  isMobile: boolean;
  isLowEnd: boolean;
  prefersReducedMotion: boolean;
  supportsWebGL2: boolean;
  deviceMemory?: number;
  hardwareConcurrency?: number;
}

export function use3DOptimization(baseModelUrl: string): OptimizationSettings {
  const [capabilities, setCapabilities] = useState<DeviceCapabilities>({
    isMobile: false,
    isLowEnd: false,
    prefersReducedMotion: false,
    supportsWebGL2: false,
  });

  useEffect(() => {
    // Detect device capabilities
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    ) || window.innerWidth < 768;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    // Check WebGL2 support
    const canvas = document.createElement('canvas');
    const gl2 = canvas.getContext('webgl2');
    const supportsWebGL2 = !!gl2;
    
    // Detect low-end devices
    const deviceMemory = (navigator as any).deviceMemory || 4; // Default to 4GB if not available
    const hardwareConcurrency = navigator.hardwareConcurrency || 4;
    const isLowEnd = deviceMemory < 4 || hardwareConcurrency < 4 || isMobile;

    setCapabilities({
      isMobile,
      isLowEnd,
      prefersReducedMotion,
      supportsWebGL2,
      deviceMemory,
      hardwareConcurrency,
    });
  }, []);

  // Generate optimized settings based on capabilities
  const settings: OptimizationSettings = {
    // Model URLs - use mobile-optimized versions for mobile devices
    modelUrl: capabilities.isMobile 
      ? baseModelUrl.replace('.glb', '-mobile.glb')
      : baseModelUrl,
    lowResModelUrl: baseModelUrl.replace('.glb', '-lowres.glb'),
    
    // Pixel ratio - limit on mobile to save performance
    pixelRatio: capabilities.isMobile ? [1, 1.5] : [1, 2],
    
    // Antialiasing - disable on low-end devices
    antialias: !capabilities.isLowEnd,
    
    // Shadow quality
    shadowMapSize: capabilities.isMobile ? 512 : capabilities.isLowEnd ? 1024 : 2048,
    
    // Animations
    enableAnimations: !capabilities.prefersReducedMotion && !capabilities.isLowEnd,
    
    // HDR lighting - disable on low-end devices
    enableHDR: !capabilities.isLowEnd,
    
    // Polygon limits
    maxPolygons: capabilities.isMobile ? 5000 : capabilities.isLowEnd ? 10000 : 20000,
    
    // Loading strategy
    loadingStrategy: capabilities.isLowEnd ? 'progressive' : 'eager',
  };

  return settings;
}

/**
 * Hook for progressive 3D asset loading
 */
export function useProgressiveLoading(modelUrl: string) {
  const [loadingState, setLoadingState] = useState<'idle' | 'loading-lowres' | 'loading-hires' | 'complete'>('idle');
  const [currentModelUrl, setCurrentModelUrl] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  const startProgressiveLoad = () => {
    const lowResUrl = modelUrl.replace('.glb', '-lowres.glb');
    
    // Start with low-res model
    setLoadingState('loading-lowres');
    setCurrentModelUrl(lowResUrl);
    
    // Simulate loading progress (in real implementation, this would come from the loader)
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 50) {
          clearInterval(progressInterval);
          // Switch to high-res model
          setLoadingState('loading-hires');
          setCurrentModelUrl(modelUrl);
          
          // Continue progress for high-res
          const hiresInterval = setInterval(() => {
            setProgress(prev => {
              if (prev >= 100) {
                clearInterval(hiresInterval);
                setLoadingState('complete');
                return 100;
              }
              return prev + 2;
            });
          }, 50);
          
          return 50;
        }
        return prev + 5;
      });
    }, 100);
  };

  return {
    loadingState,
    currentModelUrl,
    progress,
    startProgressiveLoad,
  };
}

/**
 * Hook for preloading 3D assets
 */
export function useAssetPreloader() {
  const [preloadedAssets, setPreloadedAssets] = useState<Set<string>>(new Set());

  const preloadAsset = async (url: string): Promise<void> => {
    if (preloadedAssets.has(url)) {
      return Promise.resolve();
    }

    return new Promise((resolve, reject) => {
      const link = document.createElement('link');
      link.rel = 'prefetch';
      link.href = url;
      link.onload = () => {
        setPreloadedAssets(prev => new Set([...prev, url]));
        resolve();
      };
      link.onerror = reject;
      document.head.appendChild(link);
    });
  };

  const isPreloaded = (url: string) => preloadedAssets.has(url);

  return { preloadAsset, isPreloaded };
}