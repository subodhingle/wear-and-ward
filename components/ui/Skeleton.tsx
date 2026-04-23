'use client';

/**
 * Skeleton — Base skeleton loader component with shimmer animation.
 *
 * Requirements: 15.8, 27.1
 *
 * - Provides a pulsing shimmer effect for loading states
 * - Used as building block for specific skeleton components
 */

import { motion } from 'framer-motion';

interface SkeletonProps {
  /** Width of the skeleton (CSS value) */
  width?: string | number;
  /** Height of the skeleton (CSS value) */
  height?: string | number;
  /** Border radius (CSS value) */
  radius?: string;
  /** Additional CSS classes */
  className?: string;
}

export default function Skeleton({
  width = '100%',
  height = '1rem',
  radius = '0.125rem',
  className = '',
}: SkeletonProps) {
  return (
    <motion.div
      className={`bg-brand-primary/10 relative overflow-hidden ${className}`}
      style={{
        width,
        height,
        borderRadius: radius,
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
    >
      {/* Shimmer effect */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-brand-secondary/20 to-transparent"
        animate={{
          x: ['-100%', '100%'],
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          ease: 'linear',
        }}
      />
    </motion.div>
  );
}
