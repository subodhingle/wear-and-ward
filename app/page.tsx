/**
 * Landing page — Server Component.
 *
 * Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 6.1, 6.6, 11.1, 11.2,
 *               12.1–12.5, 24.1–24.4, 25.1–25.5
 *
 * Sections (in order):
 *  1. Hero — full-viewport 3D hero (dynamic import, ssr: false)
 *  2. BrandStatement — tagline with scroll-triggered animation
 *  3. ColorShowcase — three color cards with 3D tilt
 *  4. ProductHighlights — four feature cards
 *  5. FabricStory — fabric composition and care
 */

import dynamic from 'next/dynamic';
import BrandStatement from '@/components/product/BrandStatement';
import ColorShowcase from '@/components/product/ColorShowcase';
import ProductHighlights from '@/components/product/ProductHighlights';
import FabricStory from '@/components/product/FabricStory';
import ParallaxSection from '@/components/ui/ParallaxSection';

// Hero3D is a Client Component that uses WebGL — disable SSR to avoid
// server-side rendering of Three.js / React Three Fiber.
const Hero3D = dynamic(() => import('@/components/3d/Hero3D'), { ssr: false });

export default function Home() {
  return (
    <>
      {/* ── 1. Hero ─────────────────────────────────────────────────────── */}
      <section
        className="relative w-full h-screen bg-brand-primary overflow-hidden"
        aria-label="Hero — interactive 3D product viewer"
      >
        {/* Parallax background layer — sits behind the 3D canvas */}
        <ParallaxSection
          className="absolute inset-0 z-0"
          speed={0.3}
        >
          <div className="w-full h-full bg-brand-primary" aria-hidden="true" />
        </ParallaxSection>

        {/* 3D canvas sits above the parallax background */}
        <div className="relative z-10 w-full h-full">
          <Hero3D
            modelUrl="/models/hero-tshirt.glb"
            fallbackImage="/images/hero-placeholder.svg"
            fallbackAlt="Wear & Ward hero product placeholder"
          />
        </div>

        {/* Scroll-down hint */}
        <div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-brand-secondary/60 pointer-events-none"
          aria-hidden="true"
        >
          <span className="font-sans text-xs tracking-[0.2em] uppercase">
            Scroll
          </span>
          <svg
            width="16"
            height="24"
            viewBox="0 0 16 24"
            fill="none"
            className="animate-bounce"
            aria-hidden="true"
          >
            <rect
              x="1"
              y="1"
              width="14"
              height="22"
              rx="7"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <circle cx="8" cy="7" r="2" fill="currentColor" />
          </svg>
        </div>
      </section>

      {/* ── 2. Brand Statement ──────────────────────────────────────────── */}
      <BrandStatement />

      {/* ── 3. Color Showcase ───────────────────────────────────────────── */}
      <ColorShowcase />

      {/* ── 4. Product Highlights ───────────────────────────────────────── */}
      <ProductHighlights />

      {/* ── 5. Fabric Story ─────────────────────────────────────────────── */}
      <FabricStory />
    </>
  );
}
