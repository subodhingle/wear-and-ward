/**
 * useErrorHandler — React hook for handling errors in components.
 *
 * Requirements: 17.1, 17.3
 *
 * - Provides error state management
 * - Integrates with toast notifications
 * - Supports retry functionality
 */

import { useCallback, useState } from 'react';
import { handleError, APIError } from '@/lib/errors';
import { useUIStore } from '@/stores/useUIStore';

interface UseErrorHandlerReturn {
  /** Current error state */
  error: string | null;
  /** Whether the last error is retryable */
  isRetryable: boolean;
  /** Handle an error (logs it and shows user message) */
  handleError: (error: unknown, context?: Record<string, any>) => void;
  /** Clear the current error */
  clearError: () => void;
  /** Show error as toast notification */
  showErrorToast: (error: unknown, context?: Record<string, any>) => void;
}

export function useErrorHandler(): UseErrorHandlerReturn {
  const [error, setError] = useState<string | null>(null);
  const [isRetryable, setIsRetryable] = useState(false);
  const addToast = useUIStore(state => state.addToast);

  const handleErrorCallback = useCallback((
    err: unknown,
    context?: Record<string, any>
  ) => {
    const { userMessage, shouldRetry } = handleError(err, context);
    setError(userMessage);
    setIsRetryable(shouldRetry);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
    setIsRetryable(false);
  }, []);

  const showErrorToast = useCallback((
    err: unknown,
    context?: Record<string, any>
  ) => {
    const { userMessage } = handleError(err, context);
    addToast({
      type: 'error',
      message: userMessage,
      duration: 5000,
    });
  }, [addToast]);

  return {
    error,
    isRetryable,
    handleError: handleErrorCallback,
    clearError,
    showErrorToast,
  };
}

/**
 * useAsyncError — Hook for handling async operation errors
 */
export function useAsyncError() {
  const { showErrorToast } = useErrorHandler();

  const executeAsync = useCallback(async <T>(
    operation: () => Promise<T>,
    options?: {
      onError?: (error: unknown) => void;
      showToast?: boolean;
      context?: Record<string, any>;
    }
  ): Promise<T | null> => {
    try {
      return await operation();
    } catch (error) {
      if (options?.onError) {
        options.onError(error);
      }

      if (options?.showToast !== false) {
        showErrorToast(error, options?.context);
      }

      return null;
    }
  }, [showErrorToast]);

  return { executeAsync };
}