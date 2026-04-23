'use client';

/**
 * ErrorBoundary — React error boundary component for catching and handling errors.
 *
 * Requirements: 17.1, 17.6
 *
 * - Catches React errors via componentDidCatch and getDerivedStateFromError
 * - Logs errors to console and analytics
 * - Displays fallback UI with "Refresh Page" button
 * - Supports custom fallback UI via props
 */

import React, { Component, ReactNode } from 'react';
import ErrorFallback from './ErrorFallback';

interface ErrorBoundaryProps {
  children: ReactNode;
  /** Custom fallback UI to display when an error occurs */
  fallback?: ReactNode;
  /** Callback function called when an error is caught */
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    // Update state so the next render will show the fallback UI
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    // Log error to console
    console.error('ErrorBoundary caught an error:', error, errorInfo);

    // Log to Google Analytics if available
    try {
      if (typeof window !== 'undefined' && window.gtag) {
        window.gtag('event', 'exception', {
          description: error.message,
          fatal: true,
        });
      }
    } catch (analyticsError) {
      // Silently fail if analytics logging fails
      console.warn('Failed to log error to analytics:', analyticsError);
    }

    // Call custom error handler if provided
    if (this.props.onError) {
      try {
        this.props.onError(error, errorInfo);
      } catch (handlerError) {
        console.error('Error in onError handler:', handlerError);
      }
    }
  }

  render() {
    if (this.state.hasError) {
      // Render custom fallback if provided
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Render default fallback UI
      return (
        <ErrorFallback
          title="Something went wrong"
          message={
            this.state.error?.message ||
            'An unexpected error occurred. Please try refreshing the page.'
          }
        />
      );
    }

    return this.props.children;
  }
}

// Type declaration for gtag (matches existing types/gtag.d.ts)
declare global {
  interface Window {
    gtag?: (
      command: 'event' | 'config' | 'set' | 'js',
      targetId: string,
      params?: Record<string, unknown>
    ) => void;
  }
}
