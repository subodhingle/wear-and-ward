'use client';

/**
 * StaggerContainer / StaggerItem — Staggered scroll-triggered animations.
 *
 * Requirements: 11.4
 *
 * Usage:
 *   <StaggerContainer>
 *     <StaggerItem>...</StaggerItem>
 *     <StaggerItem>...</StaggerItem>
 *   </StaggerContainer>
 *
 * - Container staggers children by `staggerDelay` ms (default 100ms)
 * - Each item fades in: opacity 0→1 and translateY 40px→0 over 600ms
 * - Triggers once when container enters the viewport
 * - Respects prefers-reduced-motion: shows content immediately when enabled
 * - Uses hardware-accelerated CSS transforms (animate-gpu class)
 */

import { useRef, type ReactNode } from 'react';
import { motion, useInView } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface StaggerContainerProps {
  children: ReactNode;
  className?: string;
  /** Delay between each child animation in milliseconds. Default: 100 */
  staggerDelay?: number;
}

interface StaggerItemProps {
  children: ReactNode;
  className?: string;
}

// ---------------------------------------------------------------------------
// StaggerContainer
// ---------------------------------------------------------------------------

export function StaggerContainer({
  children,
  className,
  staggerDelay = 100,
}: StaggerContainerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const isInView = useInView(ref as React.RefObject<Element>, {
    once: true,
    margin: '-10% 0px',
  });

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: staggerDelay / 1000, // convert ms to seconds
      },
    },
  };

  // When reduced motion is preferred, render without animation
  if (prefersReducedMotion) {
    return (
      <div ref={ref} className={className}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      ref={ref}
      className={className}
      variants={containerVariants}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
    >
      {children}
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// StaggerItem
// ---------------------------------------------------------------------------

export function StaggerItem({ children, className }: StaggerItemProps) {
  const prefersReducedMotion = useReducedMotion();

  const itemVariants = {
    hidden: { opacity: 0, y: 40 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: [0.25, 0.46, 0.45, 0.94] as [number, number, number, number],
      },
    },
  };

  // When reduced motion is preferred, render without animation
  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={`animate-gpu${className ? ` ${className}` : ''}`}
      variants={itemVariants}
    >
      {children}
    </motion.div>
  );
}
