'use client';

/**
 * PerformanceMonitor — Client-side performance monitoring component
 * 
 * Requirements: 15.1, 15.2
 * 
 * - Initializes Web Vitals tracking
 * - Monitors 3D performance
 * - Reports to analytics
 * - Only runs on client-side
 */

import { useEffect } from 'react';
import { initPerformanceMonitoring, reportWebVitals } from '@/lib/performance';

export default function PerformanceMonitor() {
  useEffect(() => {
    // Initialize performance monitoring only on client side
    if (typeof window !== 'undefined') {
      initPerformanceMonitoring();
    }
  }, []);

  // This component doesn't render anything
  return null;
}

/**
 * Export reportWebVitals for Next.js _app.js integration
 */
export { reportWebVitals };