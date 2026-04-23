'use client';

/**
 * ParallaxSection — Applies a parallax scrolling effect to its children.
 *
 * Requirements: 11.3
 *
 * - Background moves at `speed` fraction of scroll speed (default 0.5 = 50%)
 * - Uses Framer Motion useScroll + useTransform for smooth, performant parallax
 * - Uses will-change: transform for hardware acceleration
 * - Respects prefers-reduced-motion: disables parallax when enabled
 */

import { useRef, type ReactNode } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface ParallaxSectionProps {
  children: ReactNode;
  className?: string;
  /**
   * Parallax speed multiplier.
   * 0 = no movement, 0.5 = half scroll speed (default), 1 = full scroll speed.
   */
  speed?: number;
}

export default function ParallaxSection({
  children,
  className,
  speed = 0.5,
}: ParallaxSectionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  // Track scroll progress relative to this element
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  // Map scroll progress [0, 1] to a vertical offset
  // At speed=0.5, the element moves at 50% of the scroll distance
  const yRange = 200 * speed; // pixels of total movement
  const y = useTransform(scrollYProgress, [0, 1], [-yRange / 2, yRange / 2]);

  // No parallax when reduced motion is preferred
  if (prefersReducedMotion) {
    return (
      <div ref={ref} className={className}>
        {children}
      </div>
    );
  }

  return (
    <div ref={ref} className={`relative overflow-hidden${className ? ` ${className}` : ''}`}>
      <motion.div
        style={{
          y,
          willChange: 'transform',
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}
