/**
 * APIError class tests
 *
 * Requirements: 17.1, 17.3
 *
 * Tests API error creation, status codes, user messages, and retry logic
 */

import { APIError, API_ERROR_CODES } from '../APIError';

describe('APIError', () => {
  describe('constructor', () => {
    it('creates error with default values', () => {
      const error = new APIError({
        message: 'Test error',
      });

      expect(error.name).toBe('APIError');
      expect(error.message).toBe('Test error');
      expect(error.status).toBe(500);
      expect(error.code).toBe('UNKNOWN_ERROR');
      expect(error.isRetryable).toBe(false);
      expect(error.userMessage).toBe('Server error. Please try again later.');
    });

    it('creates error with custom values', () => {
      const originalError = new Error('Original error');
      const error = new APIError({
        message: 'Custom error',
        status: 404,
        code: 'NOT_FOUND',
        userMessage: 'Custom user message',
        isRetryable: true,
        originalError,
      });

      expect(error.message).toBe('Custom error');
      expect(error.status).toBe(404);
      expect(error.code).toBe('NOT_FOUND');
      expect(error.userMessage).toBe('Custom user message');
      expect(error.isRetryable).toBe(true);
      expect(error.originalError).toBe(originalError);
    });

    it('generates appropriate user messages for different status codes', () => {
      const testCases = [
        { status: 400, expected: 'Invalid request. Please check your input and try again.' },
        { status: 401, expected: 'Authentication required. Please log in and try again.' },
        { status: 403, expected: 'Access denied. You do not have permission to perform this action.' },
        { status: 404, expected: 'The requested resource was not found.' },
        { status: 408, expected: 'Request timeout. Please try again.' },
        { status: 429, expected: 'Too many requests. Please wait a moment and try again.' },
        { status: 500, expected: 'Server error. Please try again later.' },
        { status: 502, expected: 'Service temporarily unavailable. Please try again later.' },
        { status: 503, expected: 'Service temporarily unavailable. Please try again later.' },
        { status: 504, expected: 'Service temporarily unavailable. Please try again later.' },
        { status: 999, expected: 'An unexpected error occurred. Please try again.' },
      ];

      testCases.forEach(({ status, expected }) => {
        const error = new APIError({
          message: 'Test error',
          status,
        });
        expect(error.userMessage).toBe(expected);
      });
    });
  });

  describe('isNetworkError', () => {
    it('returns true for APIError with isRetryable=true', () => {
      const error = new APIError({
        message: 'Network error',
        isRetryable: true,
      });

      expect(APIError.isNetworkError(error)).toBe(true);
    });

    it('returns false for APIError with isRetryable=false', () => {
      const error = new APIError({
        message: 'Client error',
        isRetryable: false,
      });

      expect(APIError.isNetworkError(error)).toBe(false);
    });

    it('returns true for Error with network-related message', () => {
      const networkErrors = [
        new Error('network error occurred'),
        new Error('fetch error'),
        new Error('connection error'),
        new Error('timeout'),
        new Error('ECONNREFUSED'),
        new Error('ENOTFOUND'),
        new Error('ETIMEDOUT'),
      ];

      networkErrors.forEach(error => {
        expect(APIError.isNetworkError(error)).toBe(true);
      });
    });

    it('returns false for Error with non-network message', () => {
      const error = new Error('validation failed');
      expect(APIError.isNetworkError(error)).toBe(false);
    });

    it('returns false for non-Error values', () => {
      expect(APIError.isNetworkError('string error')).toBe(false);
      expect(APIError.isNetworkError(null)).toBe(false);
      expect(APIError.isNetworkError(undefined)).toBe(false);
      expect(APIError.isNetworkError({})).toBe(false);
    });
  });

  describe('fromResponse', () => {
    it('creates APIError from JSON response', async () => {
      const mockResponse = {
        ok: false,
        status: 400,
        statusText: 'Bad Request',
        headers: new Headers({ 'content-type': 'application/json' }),
        json: jest.fn().mockResolvedValue({
          message: 'Validation failed',
          code: 'VALIDATION_ERROR',
          userMessage: 'Please check your input',
        }),
      } as unknown as Response;

      const error = await APIError.fromResponse(mockResponse);

      expect(error.message).toBe('Validation failed');
      expect(error.status).toBe(400);
      expect(error.code).toBe('VALIDATION_ERROR');
      expect(error.userMessage).toBe('Please check your input');
      expect(error.isRetryable).toBe(false);
    });

    it('creates APIError from text response', async () => {
      const mockResponse = {
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
        headers: new Headers({ 'content-type': 'text/plain' }),
        text: jest.fn().mockResolvedValue('Server error occurred'),
      } as unknown as Response;

      const error = await APIError.fromResponse(mockResponse);

      expect(error.message).toBe('Server error occurred');
      expect(error.status).toBe(500);
      expect(error.isRetryable).toBe(true); // 5xx errors are retryable
    });

    it('handles response parsing errors', async () => {
      const mockResponse = {
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
        headers: new Headers({ 'content-type': 'application/json' }),
        json: jest.fn().mockRejectedValue(new Error('Parse error')),
        text: jest.fn().mockResolvedValue('Internal Server Error'),
      } as unknown as Response;

      const error = await APIError.fromResponse(mockResponse);

      expect(error.message).toBe('Internal Server Error');
      expect(error.status).toBe(500);
    });

    it('marks appropriate status codes as retryable', async () => {
      const retryableStatuses = [500, 502, 503, 504, 408, 429];
      const nonRetryableStatuses = [400, 401, 403, 404];

      for (const status of retryableStatuses) {
        const mockResponse = {
          ok: false,
          status,
          statusText: 'Error',
          headers: new Headers(),
          text: jest.fn().mockResolvedValue('Error'),
        } as unknown as Response;

        const error = await APIError.fromResponse(mockResponse);
        expect(error.isRetryable).toBe(true);
      }

      for (const status of nonRetryableStatuses) {
        const mockResponse = {
          ok: false,
          status,
          statusText: 'Error',
          headers: new Headers(),
          text: jest.fn().mockResolvedValue('Error'),
        } as unknown as Response;

        const error = await APIError.fromResponse(mockResponse);
        expect(error.isRetryable).toBe(false);
      }
    });
  });

  describe('fromNetworkError', () => {
    it('creates APIError from network error', () => {
      const networkError = new Error('fetch failed');
      const error = APIError.fromNetworkError(networkError);

      expect(error.message).toBe('Network error: fetch failed');
      expect(error.status).toBe(0);
      expect(error.code).toBe('NETWORK_ERROR');
      expect(error.userMessage).toBe('Network connection failed. Please check your internet connection and try again.');
      expect(error.isRetryable).toBe(true);
      expect(error.originalError).toBe(networkError);
    });
  });

  describe('API_ERROR_CODES', () => {
    it('exports expected error codes', () => {
      expect(API_ERROR_CODES.NETWORK_ERROR).toBe('NETWORK_ERROR');
      expect(API_ERROR_CODES.TIMEOUT).toBe('TIMEOUT');
      expect(API_ERROR_CODES.VALIDATION_ERROR).toBe('VALIDATION_ERROR');
      expect(API_ERROR_CODES.NOT_FOUND).toBe('NOT_FOUND');
      expect(API_ERROR_CODES.UNAUTHORIZED).toBe('UNAUTHORIZED');
      expect(API_ERROR_CODES.FORBIDDEN).toBe('FORBIDDEN');
      expect(API_ERROR_CODES.SERVER_ERROR).toBe('SERVER_ERROR');
      expect(API_ERROR_CODES.SERVICE_UNAVAILABLE).toBe('SERVICE_UNAVAILABLE');
    });
  });
});