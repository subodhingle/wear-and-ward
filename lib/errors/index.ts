/**
 * Error handling utilities for the Wear & Ward application.
 *
 * Requirements: 17.1, 17.3
 *
 * - Centralized error handling
 * - API error management with retry logic
 * - User-friendly error messages
 */

export { APIError, API_ERROR_CODES, type APIErrorCode } from './APIError';
export { PaymentError, type PaymentErrorCode } from './PaymentError';
export { withRetry, fetchWithRetry, fetchJSONWithRetry, type RetryOptions } from './retryUtils';

import { APIError } from './APIError';

/**
 * Format error for display to users
 */
export function formatErrorForUser(error: unknown): string {
  if (error instanceof APIError) {
    return error.userMessage;
  }

  if (error instanceof Error) {
    // Don't expose internal error messages to users
    return 'An unexpected error occurred. Please try again.';
  }

  return 'Something went wrong. Please try again.';
}

/**
 * Log error for debugging and analytics
 */
export function logError(error: unknown, context?: Record<string, any>): void {
  console.error('Application error:', {
    error: error instanceof Error ? {
      name: error.name,
      message: error.message,
      stack: error.stack,
    } : error,
    context,
    timestamp: new Date().toISOString(),
  });

  // Log to analytics if available
  try {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'exception', {
        description: error instanceof Error ? error.message : String(error),
        fatal: false,
        custom_map: context,
      });
    }
  } catch (analyticsError) {
    console.warn('Failed to log error to analytics:', analyticsError);
  }
}

/**
 * Handle error with logging and user notification
 */
export function handleError(
  error: unknown,
  context?: Record<string, any>
): { userMessage: string; shouldRetry: boolean } {
  // Log the error
  logError(error, context);

  // Determine user message and retry capability
  const userMessage = formatErrorForUser(error);
  const shouldRetry = APIError.isNetworkError(error) || 
    (error instanceof APIError && error.isRetryable);

  return { userMessage, shouldRetry };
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