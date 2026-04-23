'use client';

// Extend JSX namespace with React Three Fiber intrinsic elements
/// <reference types="@react-three/fiber" />

/**
 * ProductViewer3D — Interactive 3D product viewer with OrbitControls.
 *
 * Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7, 6.8, 6.9
 *
 * - Drag to rotate (360° horizontal, 90° vertical)
 * - Pinch/scroll to zoom (50%–200% of default)
 * - HDR lighting for realistic fabric texture
 * - Idle rotation at 5°/second when not interacted with
 * - Material color update on variant change within 500ms
 * - Mobile: reduced DPR and shadow quality
 * - Fallback image on load failure
 */

import {
  Suspense,
  useRef,
  useEffect,
  useState,
  useCallback,
  Component,
  ErrorInfo,
  ReactNode,
} from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useGLTF, Environment, Html, useProgress, OrbitControls } from '@react-three/drei';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { use3DOptimization } from '@/hooks/use3DOptimization';
import * as THREE from 'three';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ProductViewer3DProps {
  /** Path to the GLB model. */
  modelUrl: string;
  /** Active color variant. */
  colorVariant: 'sand' | 'moss' | 'carbon';
  /** Fallback image shown on mobile or on load failure. */
  fallbackImage: string;
  /** Alt text for the fallback image. */
  fallbackAlt?: string;
  /** Called when the model finishes loading. */
  onLoadComplete?: () => void;
  /** Called when the model fails to load. */
  onLoadError?: (error: Error) => void;
}

// ---------------------------------------------------------------------------
// Color map
// ---------------------------------------------------------------------------

const COLOR_HEX: Record<string, string> = {
  sand: '#d8c3a5',
  moss: '#4a6741',
  carbon: '#2c2c2c',
};

// ---------------------------------------------------------------------------
// Loading progress (rendered inside the R3F canvas via Html)
// Req 27.2 — spinner with percentage indicator using useProgress from Drei
// ---------------------------------------------------------------------------

interface LoadingProgressProps {
  /** Optional callback to report progress to the outer component */
  onProgress?: (progress: number) => void;
}

function LoadingProgress({ onProgress }: LoadingProgressProps) {
  const { progress } = useProgress();

  // Bubble progress up to the outer overlay so it can show the same percentage
  useEffect(() => {
    onProgress?.(progress);
  }, [progress, onProgress]);

  return (
    <Html center>
      <div
        className="flex flex-col items-center gap-3"
        aria-label={`Loading 3D model: ${Math.round(progress)}%`}
        role="status"
      >
        {/* Spinner ring */}
        <div className="relative w-12 h-12">
          <div className="absolute inset-0 rounded-full border-2 border-brand-secondary/30" />
          <div
            className="absolute inset-0 rounded-full border-2 border-t-brand-secondary border-r-transparent border-b-transparent border-l-transparent animate-spin"
            style={{ animationDuration: '1s' }}
          />
        </div>
        {/* Percentage — Req 27.2 */}
        <span className="text-brand-secondary text-sm font-sans tabular-nums">
          {Math.round(progress)}%
        </span>
      </div>
    </Html>
  );
}

// ---------------------------------------------------------------------------
// 3D product model with idle rotation and color variant support
// ---------------------------------------------------------------------------

interface ProductModelProps {
  url: string;
  colorVariant: string;
  isInteracting: boolean;
  onLoad?: () => void;
  onError?: (err: Error) => void;
}

function ProductModel({ url, colorVariant, isInteracting, onLoad, onError }: ProductModelProps) {
  const groupRef = useRef<THREE.Group>(null);

  // Load the GLB model — throws a Promise (Suspense) or Error
  let gltf: ReturnType<typeof useGLTF> | null = null;
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    gltf = useGLTF(url);
  } catch (err) {
    if (err instanceof Error) {
      console.error('Failed to load 3D model:', err);
      onError?.(err);
    }
    throw err; // re-throw so Suspense / ErrorBoundary can handle it
  }

  // Notify parent when scene is ready
  useEffect(() => {
    if (gltf?.scene) {
      onLoad?.();
    }
  }, [gltf?.scene, onLoad]);

  // Update material color when colorVariant changes (Req 6.6)
  useEffect(() => {
    if (!gltf?.scene) return;
    const hex = COLOR_HEX[colorVariant];
    if (!hex) return;

    gltf.scene.traverse((child) => {
      if (
        child instanceof THREE.Mesh &&
        (child.material instanceof THREE.MeshStandardMaterial ||
          child.material instanceof THREE.MeshPhysicalMaterial)
      ) {
        child.material.color.set(hex);
      }
    });
  }, [colorVariant, gltf?.scene]);

  // Idle rotation at 5°/second (Req 6.5)
  useFrame((_state, delta) => {
    if (!groupRef.current || isInteracting) return;
    groupRef.current.rotation.y += (5 * Math.PI / 180) * delta;
  });

  if (!gltf?.scene) return null;

  return (
    <group ref={groupRef}>
      <primitive object={gltf.scene} />
    </group>
  );
}

// ---------------------------------------------------------------------------
// Error boundary for 3D model loading failures
// ---------------------------------------------------------------------------

interface ErrorBoundaryProps {
  children: ReactNode;
  onError: (err: Error) => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class ModelErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(_error: Error): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('3D Model Error Boundary caught error:', error, errorInfo);
    this.props.onError(error);
  }

  render() {
    if (this.state.hasError) {
      return null; // Parent component shows fallback
    }
    return this.props.children;
  }
}

// ---------------------------------------------------------------------------
// Main ProductViewer3D component
// ---------------------------------------------------------------------------

export default function ProductViewer3D({
  modelUrl,
  colorVariant,
  fallbackImage,
  fallbackAlt = 'Product image',
  onLoadComplete,
  onLoadError,
}: ProductViewer3DProps) {
  const [isMobile, setIsMobile] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0);
  const [hasError, setHasError] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);
  const interactionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Get optimized settings for this device
  const optimizationSettings = use3DOptimization(modelUrl);

  // Detect mobile on mount and on resize (Req 6.8)
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const handleModelLoad = useCallback(() => {
    setIsLoading(false);
    onLoadComplete?.();
  }, [onLoadComplete]);

  const handleModelError = useCallback(
    (err: Error) => {
      console.error('3D model load error:', err);
      setHasError(true);
      setIsLoading(false);
      onLoadError?.(err);
    },
    [onLoadError]
  );

  // Pointer interaction handlers — set isInteracting, clear after 2s of no input
  const handlePointerDown = useCallback(() => {
    setIsInteracting(true);
    if (interactionTimer.current) clearTimeout(interactionTimer.current);
  }, []);

  const startInteractionTimer = useCallback(() => {
    if (interactionTimer.current) clearTimeout(interactionTimer.current);
    interactionTimer.current = setTimeout(() => {
      setIsInteracting(false);
    }, 2000);
  }, []);

  const handlePointerUp = useCallback(() => {
    startInteractionTimer();
  }, [startInteractionTimer]);

  const handlePointerLeave = useCallback(() => {
    startInteractionTimer();
  }, [startInteractionTimer]);

  // Clean up timer on unmount
  useEffect(() => {
    return () => {
      if (interactionTimer.current) clearTimeout(interactionTimer.current);
    };
  }, []);

  // Mobile: render fallback image (Req 6.8)
  if (isMobile) {
    return (
      <div className="relative w-full aspect-square">
        <Image
          src={fallbackImage}
          alt={fallbackAlt}
          fill
          className="object-cover"
          priority
          sizes="100vw"
        />
      </div>
    );
  }

  // Error state: render fallback image with Try Again button (Req 6.9, 17.2)
  if (hasError) {
    return (
      <div className="relative w-full aspect-square flex flex-col items-center justify-center bg-brand-primary/10">
        <div className="relative w-full h-full">
          <Image
            src={fallbackImage}
            alt={fallbackAlt}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-brand-primary/60 backdrop-blur-sm">
          <p className="text-brand-secondary text-sm mb-4">Failed to load 3D model</p>
          <button
            onClick={() => {
              setHasError(false);
              setIsLoading(true);
              setLoadProgress(0);
            }}
            className="px-6 py-2 bg-brand-secondary text-brand-primary text-sm font-semibold rounded-sm hover:bg-brand-secondary/90 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-secondary focus:ring-offset-2 focus:ring-offset-brand-primary"
            aria-label="Try loading 3D model again"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative w-full aspect-square cursor-grab active:cursor-grabbing"
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerLeave}
      aria-label="Interactive 3D product viewer"
      role="img"
    >
      {/* Loading overlay — fades out once model is ready (Req 6.1) */}
      <AnimatePresence>
        {isLoading && (
          <motion.div
            key="loading-overlay"
            className="absolute inset-0 z-10 flex items-center justify-center bg-brand-primary/80"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          >
            {/* Req 27.2 — spinner with percentage indicator */}
            <div
              className="flex flex-col items-center gap-3"
              role="status"
              aria-label={`Loading 3D model: ${Math.round(loadProgress)}%`}
            >
              <div className="relative w-12 h-12">
                <div className="absolute inset-0 rounded-full border-2 border-brand-secondary/30" />
                <div className="absolute inset-0 rounded-full border-2 border-t-brand-secondary border-r-transparent border-b-transparent border-l-transparent animate-spin" />
              </div>
              <span className="text-brand-secondary text-sm font-sans tabular-nums">
                {Math.round(loadProgress)}%
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Canvas
        camera={{ position: [0, 0, 5], fov: 45 }}
        gl={{
          antialias: optimizationSettings.antialias,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        // Use optimized DPR based on device capabilities
        dpr={optimizationSettings.pixelRatio}
        style={{ background: 'transparent' }}
      >
        {/* HDR environment lighting for realistic fabric texture - disabled on low-end devices */}
        {optimizationSettings.enableHDR && <Environment preset="studio" />}

        {/* Directional key light */}
        <directionalLight position={[5, 5, 5]} intensity={1.5} castShadow />
        {/* Fill light */}
        <directionalLight position={[-5, 3, -5]} intensity={0.5} />
        {/* Rim light */}
        <directionalLight position={[0, 5, -5]} intensity={0.8} />
        {/* Ambient */}
        <ambientLight intensity={0.3} />

        {/*
         * OrbitControls — drag to rotate, scroll/pinch to zoom (Req 6.2, 6.3)
         * - enablePan=false: no panning
         * - minDistance/maxDistance: zoom range ~50%–200% of default (camera at z=5)
         * - maxPolarAngle=PI/2: limit vertical rotation to 90° (Req 6.2)
         * - enableDamping: smooth deceleration
         */}
        <OrbitControls
          enablePan={false}
          enableZoom={true}
          minDistance={3}
          maxDistance={8}
          maxPolarAngle={Math.PI / 2}
          enableDamping={true}
          dampingFactor={0.05}
        />

        <ModelErrorBoundary onError={handleModelError}>
          <Suspense fallback={<LoadingProgress onProgress={setLoadProgress} />}>
            <ProductModel
              url={optimizationSettings.modelUrl}
              colorVariant={colorVariant}
              isInteracting={isInteracting}
              onLoad={handleModelLoad}
              onError={handleModelError}
            />
          </Suspense>
        </ModelErrorBoundary>
      </Canvas>
    </div>
  );
}
