/**
 * APIError — Custom error class for API-related errors.
 *
 * Requirements: 17.1, 17.3
 *
 * - Provides structured error information with status codes
 * - Supports user-friendly error messages
 * - Includes retry logic for network errors
 */

export class APIError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly userMessage: string;
  public readonly isRetryable: boolean;
  public readonly originalError?: Error;

  constructor({
    message,
    status = 500,
    code = 'UNKNOWN_ERROR',
    userMessage,
    isRetryable = false,
    originalError,
  }: {
    message: string;
    status?: number;
    code?: string;
    userMessage?: string;
    isRetryable?: boolean;
    originalError?: Error;
  }) {
    super(message);
    this.name = 'APIError';
    this.status = status;
    this.code = code;
    this.userMessage = userMessage || this.getDefaultUserMessage(status);
    this.isRetryable = isRetryable;
    this.originalError = originalError;

    // Maintain proper stack trace for where our error was thrown (only available on V8)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, APIError);
    }
  }

  private getDefaultUserMessage(status: number): string {
    switch (status) {
      case 400:
        return 'Invalid request. Please check your input and try again.';
      case 401:
        return 'Authentication required. Please log in and try again.';
      case 403:
        return 'Access denied. You do not have permission to perform this action.';
      case 404:
        return 'The requested resource was not found.';
      case 408:
        return 'Request timeout. Please try again.';
      case 429:
        return 'Too many requests. Please wait a moment and try again.';
      case 500:
        return 'Server error. Please try again later.';
      case 502:
      case 503:
      case 504:
        return 'Service temporarily unavailable. Please try again later.';
      default:
        return 'An unexpected error occurred. Please try again.';
    }
  }

  /**
   * Check if the error is a network-related error that should be retried
   */
  static isNetworkError(error: unknown): boolean {
    if (error instanceof APIError) {
      return error.isRetryable;
    }

    if (error instanceof Error) {
      // Common network error patterns
      const networkErrorPatterns = [
        'network error',
        'fetch error',
        'connection error',
        'timeout',
        'ECONNREFUSED',
        'ENOTFOUND',
        'ETIMEDOUT',
      ];

      return networkErrorPatterns.some(pattern =>
        error.message.toLowerCase().includes(pattern.toLowerCase())
      );
    }

    return false;
  }

  /**
   * Create APIError from fetch response
   */
  static async fromResponse(response: Response): Promise<APIError> {
    let errorData: any = {};
    
    try {
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        errorData = await response.json();
      } else {
        errorData = { message: await response.text() };
      }
    } catch {
      // If we can't parse the response, use status text
      errorData = { message: response.statusText };
    }

    const isRetryable = response.status >= 500 || response.status === 408 || response.status === 429;

    return new APIError({
      message: errorData.message || `HTTP ${response.status}: ${response.statusText}`,
      status: response.status,
      code: errorData.code || `HTTP_${response.status}`,
      userMessage: errorData.userMessage,
      isRetryable,
    });
  }

  /**
   * Create APIError from network error
   */
  static fromNetworkError(error: Error): APIError {
    return new APIError({
      message: `Network error: ${error.message}`,
      status: 0,
      code: 'NETWORK_ERROR',
      userMessage: 'Network connection failed. Please check your internet connection and try again.',
      isRetryable: true,
      originalError: error,
    });
  }
}

/**
 * Common API error codes
 */
export const API_ERROR_CODES = {
  NETWORK_ERROR: 'NETWORK_ERROR',
  TIMEOUT: 'TIMEOUT',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  SERVER_ERROR: 'SERVER_ERROR',
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
} as const;

export type APIErrorCode = typeof API_ERROR_CODES[keyof typeof API_ERROR_CODES];