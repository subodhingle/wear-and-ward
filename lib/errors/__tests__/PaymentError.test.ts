/**
 * PaymentError class tests
 *
 * Requirements: 10.8, 17.3
 *
 * Tests payment error creation, provider-specific error handling, and user messages
 */

import { PaymentError, type PaymentErrorCode } from '../PaymentError';

describe('PaymentError', () => {
  describe('constructor', () => {
    it('creates payment error with default values', () => {
      const error = new PaymentError({
        message: 'Payment failed',
        paymentCode: 'card_declined',
      });

      expect(error.name).toBe('PaymentError');
      expect(error.message).toBe('Payment failed');
      expect(error.status).toBe(402);
      expect(error.code).toBe('PAYMENT_CARD_DECLINED');
      expect(error.paymentCode).toBe('card_declined');
      expect(error.provider).toBe('unknown');
      expect(error.userMessage).toBe('Your card was declined. Please try a different payment method or contact your bank.');
    });

    it('creates payment error with custom values', () => {
      const originalError = new Error('Original error');
      const error = new PaymentError({
        message: 'Custom payment error',
        paymentCode: 'insufficient_funds',
        provider: 'stripe',
        declineCode: 'insufficient_funds',
        userMessage: 'Custom user message',
        originalError,
      });

      expect(error.message).toBe('Custom payment error');
      expect(error.paymentCode).toBe('insufficient_funds');
      expect(error.provider).toBe('stripe');
      expect(error.declineCode).toBe('insufficient_funds');
      expect(error.userMessage).toBe('Custom user message');
      expect(error.originalError).toBe(originalError);
    });

    it('generates appropriate user messages for different payment codes', () => {
      const testCases: Array<{ code: PaymentErrorCode; expected: string }> = [
        {
          code: 'card_declined',
          expected: 'Your card was declined. Please try a different payment method or contact your bank.',
        },
        {
          code: 'insufficient_funds',
          expected: 'Insufficient funds. Please check your account balance or try a different card.',
        },
        {
          code: 'expired_card',
          expected: 'Your card has expired. Please use a different card or update your payment information.',
        },
        {
          code: 'invalid_card',
          expected: 'Invalid card information. Please check your card details and try again.',
        },
        {
          code: 'processing_error',
          expected: 'Payment processing failed. Please try again in a few moments.',
        },
        {
          code: 'authentication_required',
          expected: 'Additional authentication required. Please complete the verification process.',
        },
        {
          code: 'payment_method_unavailable',
          expected: 'This payment method is currently unavailable. Please try a different method.',
        },
        {
          code: 'amount_too_large',
          expected: 'Payment amount exceeds the limit. Please contact support for assistance.',
        },
        {
          code: 'amount_too_small',
          expected: 'Payment amount is below the minimum required. Please adjust your order.',
        },
        {
          code: 'currency_not_supported',
          expected: 'Currency not supported. Please contact support for assistance.',
        },
        {
          code: 'payment_timeout',
          expected: 'Payment timed out. Please try again.',
        },
        {
          code: 'network_error',
          expected: 'Network error during payment. Please check your connection and try again.',
        },
        {
          code: 'unknown_error',
          expected: 'Payment failed. Please try again or use a different payment method.',
        },
      ];

      testCases.forEach(({ code, expected }) => {
        const error = new PaymentError({
          message: 'Test error',
          paymentCode: code,
        });
        expect(error.userMessage).toBe(expected);
      });
    });

    it('marks appropriate errors as retryable', () => {
      const retryableCodes: PaymentErrorCode[] = ['processing_error', 'payment_timeout', 'network_error'];
      const nonRetryableCodes: PaymentErrorCode[] = ['card_declined', 'insufficient_funds', 'expired_card', 'invalid_card'];

      retryableCodes.forEach(code => {
        const error = new PaymentError({
          message: 'Test error',
          paymentCode: code,
        });
        expect(error.isRetryable).toBe(true);
      });

      nonRetryableCodes.forEach(code => {
        const error = new PaymentError({
          message: 'Test error',
          paymentCode: code,
        });
        expect(error.isRetryable).toBe(false);
      });
    });
  });

  describe('fromStripeError', () => {
    it('creates PaymentError from Stripe error', () => {
      const stripeError = {
        code: 'card_declined',
        message: 'Your card was declined.',
        decline_code: 'generic_decline',
      };

      const error = PaymentError.fromStripeError(stripeError);

      expect(error.message).toBe('Stripe error: Your card was declined.');
      expect(error.paymentCode).toBe('card_declined');
      expect(error.provider).toBe('stripe');
      expect(error.declineCode).toBe('generic_decline');
      expect(error.originalError).toBe(stripeError);
    });

    it('maps Stripe error codes correctly', () => {
      const testCases = [
        { stripeCode: 'card_declined', expectedCode: 'card_declined' },
        { stripeCode: 'insufficient_funds', expectedCode: 'insufficient_funds' },
        { stripeCode: 'expired_card', expectedCode: 'expired_card' },
        { stripeCode: 'incorrect_number', expectedCode: 'invalid_card' },
        { stripeCode: 'incorrect_cvc', expectedCode: 'invalid_card' },
        { stripeCode: 'incorrect_zip', expectedCode: 'invalid_card' },
        { stripeCode: 'processing_error', expectedCode: 'processing_error' },
        { stripeCode: 'authentication_required', expectedCode: 'authentication_required' },
        { stripeCode: 'amount_too_large', expectedCode: 'amount_too_large' },
        { stripeCode: 'amount_too_small', expectedCode: 'amount_too_small' },
        { stripeCode: 'unknown_code', expectedCode: 'unknown_error' },
      ];

      testCases.forEach(({ stripeCode, expectedCode }) => {
        const stripeError = {
          code: stripeCode,
          message: 'Test error',
        };

        const error = PaymentError.fromStripeError(stripeError);
        expect(error.paymentCode).toBe(expectedCode);
      });
    });
  });

  describe('fromRazorpayError', () => {
    it('creates PaymentError from Razorpay error', () => {
      const razorpayError = {
        code: 'PAYMENT_DECLINED',
        description: 'Payment was declined by the bank',
      };

      const error = PaymentError.fromRazorpayError(razorpayError);

      expect(error.message).toBe('Razorpay error: Payment was declined by the bank');
      expect(error.paymentCode).toBe('card_declined');
      expect(error.provider).toBe('razorpay');
      expect(error.originalError).toBe(razorpayError);
    });

    it('maps Razorpay error codes correctly', () => {
      const testCases = [
        { razorpayCode: 'PAYMENT_DECLINED', expectedCode: 'card_declined' },
        { razorpayCode: 'INSUFFICIENT_FUNDS', expectedCode: 'insufficient_funds' },
        { razorpayCode: 'INVALID_CARD', expectedCode: 'invalid_card' },
        { razorpayCode: 'EXPIRED_CARD', expectedCode: 'expired_card' },
        { razorpayCode: 'PROCESSING_ERROR', expectedCode: 'processing_error' },
        { razorpayCode: 'AUTHENTICATION_REQUIRED', expectedCode: 'authentication_required' },
        { razorpayCode: 'UNKNOWN_CODE', expectedCode: 'unknown_error' },
      ];

      testCases.forEach(({ razorpayCode, expectedCode }) => {
        const razorpayError = {
          code: razorpayCode,
          description: 'Test error',
        };

        const error = PaymentError.fromRazorpayError(razorpayError);
        expect(error.paymentCode).toBe(expectedCode);
      });
    });

    it('handles Razorpay error with message instead of description', () => {
      const razorpayError = {
        code: 'PAYMENT_DECLINED',
        message: 'Payment declined',
      };

      const error = PaymentError.fromRazorpayError(razorpayError);
      expect(error.message).toBe('Razorpay error: Payment declined');
    });
  });

  describe('fromGenericError', () => {
    it('creates PaymentError from Error object', () => {
      const genericError = new Error('Generic payment error');
      const error = PaymentError.fromGenericError(genericError, 'stripe');

      expect(error.message).toBe('Generic payment error');
      expect(error.paymentCode).toBe('unknown_error');
      expect(error.provider).toBe('stripe');
      expect(error.originalError).toBe(genericError);
    });

    it('creates PaymentError from string', () => {
      const error = PaymentError.fromGenericError('String error message');

      expect(error.message).toBe('String error message');
      expect(error.paymentCode).toBe('unknown_error');
      expect(error.provider).toBe('unknown');
      expect(error.originalError).toBeUndefined();
    });
  });

  describe('getSuggestions', () => {
    it('returns appropriate suggestions for different error codes', () => {
      const testCases: Array<{ code: PaymentErrorCode; expectedSuggestions: string[] }> = [
        {
          code: 'card_declined',
          expectedSuggestions: [
            'Try a different payment method',
            'Contact your bank to authorize the payment',
            'Check if your card supports online payments',
          ],
        },
        {
          code: 'insufficient_funds',
          expectedSuggestions: [
            'Check your account balance',
            'Try a different card',
            'Use a different payment method',
          ],
        },
        {
          code: 'expired_card',
          expectedSuggestions: [
            'Use a different card',
            'Update your payment information',
            'Contact your bank for a new card',
          ],
        },
        {
          code: 'invalid_card',
          expectedSuggestions: [
            'Double-check your card number',
            'Verify the expiry date and CVV',
            'Try typing the information again',
          ],
        },
        {
          code: 'processing_error',
          expectedSuggestions: [
            'Try again in a few moments',
            'Check your internet connection',
            'Use a different payment method if the issue persists',
          ],
        },
        {
          code: 'payment_timeout',
          expectedSuggestions: [
            'Try again in a few moments',
            'Check your internet connection',
            'Use a different payment method if the issue persists',
          ],
        },
        {
          code: 'unknown_error',
          expectedSuggestions: [
            'Try again with the same payment method',
            'Use a different payment method',
            'Contact support if the issue persists',
          ],
        },
      ];

      testCases.forEach(({ code, expectedSuggestions }) => {
        const error = new PaymentError({
          message: 'Test error',
          paymentCode: code,
        });
        expect(error.getSuggestions()).toEqual(expectedSuggestions);
      });
    });
  });
});