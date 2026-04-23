'use client';

/**
 * ScrollReveal — Reusable scroll-triggered fade-in + slide-up wrapper.
 *
 * Requirements: 11.1, 11.2, 13.5
 *
 * - Fades in: opacity 0 → 1 over 600ms
 * - Slides up: translateY 40px → 0 over 600ms
 * - Triggers once when element enters the viewport (Intersection Observer)
 * - Respects prefers-reduced-motion: shows content immediately when enabled
 * - Uses hardware-accelerated CSS transforms (animate-gpu class)
 */

import { useRef, type ElementType, type ReactNode } from 'react';
import { motion, useInView } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface ScrollRevealProps {
  children: ReactNode;
  /** Delay before animation starts, in seconds. Default: 0 */
  delay?: number;
  className?: string;
  /** HTML element to render as. Default: 'div' */
  as?: ElementType;
}

export default function ScrollReveal({
  children,
  delay = 0,
  className,
  as: Tag = 'div',
}: ScrollRevealProps) {
  const ref = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  // Trigger once when 10% of the element is visible, with a -10% root margin
  const isInView = useInView(ref as React.RefObject<Element>, {
    once: true,
    margin: '-10% 0px',
  });

  // When reduced motion is preferred, render children immediately without animation
  if (prefersReducedMotion) {
    const MotionTag = motion[Tag as keyof typeof motion] as React.ElementType;
    return (
      <MotionTag ref={ref} className={className}>
        {children}
      </MotionTag>
    );
  }

  const MotionTag = motion[Tag as keyof typeof motion] as React.ElementType;

  return (
    <MotionTag
      ref={ref}
      className={`animate-gpu${className ? ` ${className}` : ''}`}
      initial={{ opacity: 0, y: 40 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
      transition={{
        duration: 0.6,
        delay,
        ease: [0.25, 0.46, 0.45, 0.94],
      }}
    >
      {children}
    </MotionTag>
  );
}
