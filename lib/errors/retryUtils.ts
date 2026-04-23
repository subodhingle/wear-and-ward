/**
 * Retry utilities for handling network errors and API failures.
 *
 * Requirements: 17.1, 17.3
 *
 * - Exponential backoff retry logic
 * - Configurable retry attempts and delays
 * - Support for custom retry conditions
 */

import { APIError } from './APIError';

export interface RetryOptions {
  /** Maximum number of retry attempts (default: 3) */
  maxAttempts?: number;
  /** Initial delay in milliseconds (default: 1000) */
  initialDelay?: number;
  /** Maximum delay in milliseconds (default: 10000) */
  maxDelay?: number;
  /** Backoff multiplier (default: 2) */
  backoffMultiplier?: number;
  /** Custom function to determine if error should be retried */
  shouldRetry?: (error: unknown, attempt: number) => boolean;
  /** Callback called before each retry attempt */
  onRetry?: (error: unknown, attempt: number) => void;
}

/**
 * Default retry condition - retries on network errors and 5xx status codes
 */
function defaultShouldRetry(error: unknown, attempt: number): boolean {
  // Don't retry if we've exceeded reasonable attempts
  if (attempt >= 3) {
    return false;
  }

  // Retry on network errors
  if (APIError.isNetworkError(error)) {
    return true;
  }

  // Retry on specific HTTP status codes
  if (error instanceof APIError) {
    return error.isRetryable;
  }

  return false;
}

/**
 * Calculate delay with exponential backoff and jitter
 */
function calculateDelay(
  attempt: number,
  initialDelay: number,
  maxDelay: number,
  backoffMultiplier: number
): number {
  const exponentialDelay = initialDelay * Math.pow(backoffMultiplier, attempt - 1);
  const delayWithJitter = exponentialDelay * (0.5 + Math.random() * 0.5); // Add 0-50% jitter
  return Math.min(delayWithJitter, maxDelay);
}

/**
 * Sleep for specified milliseconds
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Retry an async operation with exponential backoff
 */
export async function withRetry<T>(
  operation: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const {
    maxAttempts = 3,
    initialDelay = 1000,
    maxDelay = 10000,
    backoffMultiplier = 2,
    shouldRetry = defaultShouldRetry,
    onRetry,
  } = options;

  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;

      // Don't retry on the last attempt or if retry condition is not met
      if (attempt === maxAttempts || !shouldRetry(error, attempt)) {
        throw error;
      }

      // Call retry callback if provided
      if (onRetry) {
        try {
          onRetry(error, attempt);
        } catch (callbackError) {
          console.warn('Error in retry callback:', callbackError);
        }
      }

      // Calculate delay and wait before retrying
      const delay = calculateDelay(attempt, initialDelay, maxDelay, backoffMultiplier);
      console.log(`Retrying operation in ${delay}ms (attempt ${attempt}/${maxAttempts})`);
      await sleep(delay);
    }
  }

  // This should never be reached, but TypeScript requires it
  throw lastError;
}

/**
 * Retry wrapper specifically for fetch operations
 */
export async function fetchWithRetry(
  url: string,
  options: RequestInit = {},
  retryOptions: RetryOptions = {}
): Promise<Response> {
  return withRetry(async () => {
    try {
      const response = await fetch(url, {
        ...options,
        // Add timeout if not specified
        signal: options.signal || AbortSignal.timeout(10000),
      });

      // Throw APIError for non-ok responses
      if (!response.ok) {
        throw await APIError.fromResponse(response);
      }

      return response;
    } catch (error) {
      // Convert network errors to APIError
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw APIError.fromNetworkError(error);
      }
      throw error;
    }
  }, retryOptions);
}

/**
 * Retry wrapper for JSON API calls
 */
export async function fetchJSONWithRetry<T = any>(
  url: string,
  options: RequestInit = {},
  retryOptions: RetryOptions = {}
): Promise<T> {
  const response = await fetchWithRetry(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  }, retryOptions);

  try {
    return await response.json();
  } catch (error) {
    throw new APIError({
      message: 'Failed to parse JSON response',
      status: response.status,
      code: 'INVALID_JSON',
      userMessage: 'Invalid response from server. Please try again.',
      originalError: error instanceof Error ? error : new Error(String(error)),
    });
  }
}