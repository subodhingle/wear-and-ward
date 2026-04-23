'use client';

// Extend JSX namespace with React Three Fiber intrinsic elements
// (group, mesh, primitive, directionalLight, etc.)
/// <reference types="@react-three/fiber" />

/**
 * Hero3D — Immersive 3D landing hero with mouse-follow rotation.
 *
 * Requirements: 1.1, 1.2, 1.4, 1.5, 6.1, 6.6
 *
 * - Desktop: React Three Fiber canvas with mouse-follow rotation, HDR lighting,
 *   Draco-compressed GLB model, and a loading progress indicator.
 * - Mobile: Falls back to a high-quality static image (no WebGL overhead).
 */

import { Suspense, useRef, useEffect, useState, useCallback, Component, ErrorInfo, ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF, Environment, Html, useProgress } from '@react-three/drei';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { use3DOptimization, useAssetPreloader } from '@/hooks/use3DOptimization';
import * as THREE from 'three';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface Hero3DProps {
  /** Path to the GLB model (Draco-compressed). */
  modelUrl: string;
  /** Fallback image shown on mobile or on load failure. */
  fallbackImage: string;
  /** Alt text for the fallback image. */
  fallbackAlt?: string;
}

// ---------------------------------------------------------------------------
// Error boundary for 3D model loading failures
// ---------------------------------------------------------------------------

interface ErrorBoundaryProps {
  children: ReactNode;
  onError: (err?: Error) => void;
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
    this.props.onError();
  }

  render() {
    if (this.state.hasError) {
      return null; // Return null to let parent component show fallback
    }
    return this.props.children;
  }
}

// ---------------------------------------------------------------------------
// Loading indicator (rendered inside the R3F canvas via Html)
// ---------------------------------------------------------------------------

function LoadingIndicator() {
  const { progress } = useProgress();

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
        {/* Percentage */}
        <span className="text-brand-secondary text-sm font-sans tabular-nums">
          {Math.round(progress)}%
        </span>
      </div>
    </Html>
  );
}

// ---------------------------------------------------------------------------
// 3D model with mouse-follow rotation
// ---------------------------------------------------------------------------

interface ProductModelProps {
  url: string;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  onLoad?: () => void;
  onError?: (err: Error) => void;
}

function ProductModel({ url, mouseRef, onLoad, onError }: ProductModelProps) {
  const groupRef = useRef<THREE.Group>(null);
  const targetRotation = useRef({ x: 0, y: 0 });

  // Load the GLB (Draco decoder is configured globally by @react-three/drei)
  let gltf: ReturnType<typeof useGLTF> | null = null;
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    gltf = useGLTF(url);
  } catch (err) {
    // useGLTF throws a Promise (Suspense) or an Error
    // If it's an actual error (not a Suspense promise), trigger the error callback
    if (err instanceof Error) {
      console.error('Failed to load 3D model:', err);
      onError?.(err);
    }
    // Re-throw to let Suspense or ErrorBoundary handle it
    throw err;
  }

  useEffect(() => {
    if (gltf?.scene) {
      onLoad?.();
    }
  }, [gltf?.scene, onLoad]);

  // Animate: interpolate toward mouse-follow target each frame
  useFrame((_state, delta) => {
    if (!groupRef.current) return;

    // Map mouse [-1, 1] to rotation range (±15°)
    targetRotation.current.y = mouseRef.current.x * (Math.PI / 12);
    targetRotation.current.x = -mouseRef.current.y * (Math.PI / 18);

    // Smooth lerp (damping)
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      targetRotation.current.y,
      delta * 3
    );
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      targetRotation.current.x,
      delta * 3
    );
  });

  if (!gltf?.scene) return null;

  return (
    <group ref={groupRef}>
      <primitive object={gltf.scene} />
    </group>
  );
}

// ---------------------------------------------------------------------------
// Camera + scene wrapper (sets up camera position)
// ---------------------------------------------------------------------------

function SceneSetup() {
  const { camera } = useThree();

  useEffect(() => {
    camera.position.set(0, 0, 5);
    (camera as THREE.PerspectiveCamera).fov = 45;
    camera.updateProjectionMatrix();
  }, [camera]);

  return null;
}

// ---------------------------------------------------------------------------
// Idle rotation fallback model (when no mouse movement)
// ---------------------------------------------------------------------------

function IdleRotation({ groupRef }: { groupRef: React.MutableRefObject<THREE.Group | null> }) {
  useFrame((_state, delta) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y += (5 * Math.PI) / 180 * delta; // 5°/second
  });
  return null;
}

// ---------------------------------------------------------------------------
// Main Hero3D component
// ---------------------------------------------------------------------------

export default function Hero3D({ modelUrl, fallbackImage, fallbackAlt = 'Wear & Ward product' }: Hero3DProps) {
  const [isMobile, setIsMobile] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [modelExists, setModelExists] = useState<boolean | null>(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const idleGroupRef = useRef<THREE.Group | null>(null);
  const [isIdle, setIsIdle] = useState(true);
  const idleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Get optimized settings for this device
  const optimizationSettings = use3DOptimization(modelUrl);
  const { preloadAsset } = useAssetPreloader();

  // Check if model exists before attempting to load
  useEffect(() => {
    const checkModelExists = async () => {
      try {
        const response = await fetch(modelUrl, { method: 'HEAD' });
        if (response.ok) {
          setModelExists(true);
          // Only preload if model exists
          preloadAsset(optimizationSettings.modelUrl);
        } else {
          console.warn(`3D model not found: ${modelUrl} (${response.status}). Falling back to image.`);
          setModelExists(false);
        }
      } catch (err) {
        console.warn(`3D model not available: ${modelUrl}. Falling back to image.`, err);
        setModelExists(false);
      }
    };

    checkModelExists();
  }, [modelUrl, optimizationSettings.modelUrl, preloadAsset]);

  // Detect mobile on mount (and on resize)
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Track mouse position relative to container
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    // Normalise to [-1, 1]
    mouseRef.current = {
      x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
      y: ((e.clientY - rect.top) / rect.height) * 2 - 1,
    };

    // Reset idle timer
    setIsIdle(false);
    if (idleTimer.current) clearTimeout(idleTimer.current);
    idleTimer.current = setTimeout(() => {
      setIsIdle(true);
      mouseRef.current = { x: 0, y: 0 };
    }, 2000);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setIsIdle(true);
    mouseRef.current = { x: 0, y: 0 };
  }, []);

  const handleModelError = useCallback((err?: Error) => {
    console.error('3D model load error:', err);
    setHasError(true);
  }, []);

  // Show fallback on mobile or when model doesn't exist
  if (isMobile || modelExists === false) {
    return (
      <div className="relative w-full h-full">
        <Image
          src={fallbackImage}
          alt={fallbackAlt}
          fill
          className="object-cover"
          priority
          sizes="100vw"
        />
        {modelExists === false && (
          <div className="absolute bottom-4 left-4 bg-brand-primary/80 text-brand-secondary text-xs px-2 py-1 rounded">
            3D model not available
          </div>
        )}
      </div>
    );
  }

  // Show loading state while checking if model exists
  if (modelExists === null) {
    return (
      <div className="relative w-full h-full flex items-center justify-center bg-brand-primary/10">
        <div className="flex flex-col items-center gap-3" role="status" aria-label="Checking 3D model availability">
          <div className="relative w-8 h-8">
            <div className="absolute inset-0 rounded-full border-2 border-brand-secondary/30" />
            <div className="absolute inset-0 rounded-full border-2 border-t-brand-secondary border-r-transparent border-b-transparent border-l-transparent animate-spin" />
          </div>
          <span className="text-brand-secondary text-xs font-sans">Loading…</span>
        </div>
      </div>
    );
  }

  // Show fallback with "Try Again" button on error (Req 6.9, 17.2)
  if (hasError) {
    return (
      <div className="relative w-full h-full flex flex-col items-center justify-center bg-brand-primary/10">
        <div className="relative w-full h-full">
          <Image
            src={fallbackImage}
            alt={fallbackAlt}
            fill
            className="object-cover"
            priority
            sizes="100vw"
          />
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-brand-primary/60 backdrop-blur-sm">
          <p className="text-brand-secondary text-sm mb-4">Failed to load 3D model</p>
          <button
            onClick={() => {
              setHasError(false);
              setIsLoaded(false);
              setModelExists(null); // Reset model existence check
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
      ref={containerRef}
      className="relative w-full h-full cursor-grab active:cursor-grabbing"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      aria-label="Interactive 3D product viewer"
      role="img"
    >
      {/* Loading overlay — fades out once model is ready */}
      <AnimatePresence>
        {!isLoaded && (
          <motion.div
            key="loading-overlay"
            className="absolute inset-0 z-10 flex items-center justify-center bg-brand-primary/80"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          >
            {/* Spinner shown outside canvas for immediate visibility */}
            <div className="flex flex-col items-center gap-3" role="status" aria-label="Loading 3D model">
              <div className="relative w-12 h-12">
                <div className="absolute inset-0 rounded-full border-2 border-brand-secondary/30" />
                <div className="absolute inset-0 rounded-full border-2 border-t-brand-secondary border-r-transparent border-b-transparent border-l-transparent animate-spin" />
              </div>
              <span className="text-brand-secondary text-sm font-sans">Loading…</span>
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
        dpr={optimizationSettings.pixelRatio}
        style={{ background: 'transparent' }}
      >
        <SceneSetup />

        {/* HDR environment lighting for realistic fabric appearance - disabled on low-end devices */}
        {optimizationSettings.enableHDR && <Environment preset="studio" />}

        {/* Directional key light */}
        <directionalLight position={[5, 5, 5]} intensity={1.5} castShadow />
        {/* Fill light */}
        <directionalLight position={[-5, 3, -5]} intensity={0.5} />
        {/* Rim light */}
        <directionalLight position={[0, 5, -5]} intensity={0.8} />
        {/* Ambient */}
        <ambientLight intensity={0.3} />

        <ModelErrorBoundary onError={handleModelError}>
          <Suspense fallback={<LoadingIndicator />}>
            <ProductModel
              url={optimizationSettings.modelUrl}
              mouseRef={mouseRef}
              onLoad={() => setIsLoaded(true)}
              onError={handleModelError}
            />
            {isIdle && optimizationSettings.enableAnimations && <IdleRotation groupRef={idleGroupRef} />}
          </Suspense>
        </ModelErrorBoundary>
      </Canvas>
    </div>
  );
}
