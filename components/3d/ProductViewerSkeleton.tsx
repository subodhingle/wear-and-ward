'use client';

/**
 * ProductViewerSkeleton — Skeleton loader matching the ProductViewer3D layout.
 *
 * Requirements: 15.8, 27.1, 27.2
 *
 * - Mirrors the ProductViewer3D square aspect ratio
 * - Shows a centered spinner with percentage indicator (matching LoadingProgress)
 * - Used while the 3D canvas and model are initializing
 */

import { motion } from 'framer-motion';
import Skeleton from '@/components/ui/Skeleton';

interface ProductViewerSkeletonProps {
  /** Optional loading progress percentage (0–100) */
  progress?: number;
  /** Whether to show the percentage indicator */
  showProgress?: boolean;
}

export default function ProductViewerSkeleton({
  progress,
  showProgress = false,
}: ProductViewerSkeletonProps) {
  return (
    <div
      className="relative w-full aspect-square bg-brand-primary/10 rounded-sm overflow-hidden flex items-center justify-center"
      role="status"
      aria-label={
        showProgress && progress !== undefined
          ? `Loading 3D model: ${Math.round(progress)}%`
          : 'Loading 3D model'
      }
    >
      {/* Background shimmer */}
      <Skeleton width="100%" height="100%" radius="0" className="absolute inset-0" />

      {/* Centered spinner + percentage — matches LoadingProgress in ProductViewer3D */}
      <div className="relative z-10 flex flex-col items-center gap-3">
        {/* Spinner ring */}
        <div className="relative w-12 h-12">
          <div className="absolute inset-0 rounded-full border-2 border-brand-secondary/30" />
          <motion.div
            className="absolute inset-0 rounded-full border-2 border-t-brand-secondary border-r-transparent border-b-transparent border-l-transparent"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          />
        </div>

        {/* Percentage indicator */}
        {showProgress && progress !== undefined && (
          <span className="text-brand-secondary text-sm font-sans tabular-nums">
            {Math.round(progress)}%
          </span>
        )}
      </div>
    </div>
  );
}
