/**
 * PaymentError — Specialized error class for payment-related errors.
 *
 * Requirements: 10.8, 17.3
 *
 * - Handles specific payment errors (card declined, insufficient funds, etc.)
 * - Provides user-friendly error messages for payment failures
 * - Supports different payment providers (Stripe, Razorpay)
 */

import { APIError } from './APIError';

export type PaymentErrorCode =
  | 'card_declined'
  | 'insufficient_funds'
  | 'expired_card'
  | 'invalid_card'
  | 'processing_error'
  | 'authentication_required'
  | 'payment_method_unavailable'
  | 'amount_too_large'
  | 'amount_too_small'
  | 'currency_not_supported'
  | 'payment_timeout'
  | 'network_error'
  | 'unknown_error';

export class PaymentError extends APIError {
  public readonly paymentCode: PaymentErrorCode;
  public readonly provider: 'stripe' | 'razorpay' | 'unknown';
  public readonly declineCode?: string;

  constructor({
    message,
    paymentCode,
    provider = 'unknown',
    declineCode,
    userMessage,
    originalError,
  }: {
    message: string;
    paymentCode: PaymentErrorCode;
    provider?: 'stripe' | 'razorpay' | 'unknown';
    declineCode?: string;
    userMessage?: string;
    originalError?: Error;
  }) {
    super({
      message,
      status: 402, // Payment Required
      code: `PAYMENT_${paymentCode.toUpperCase()}`,
      userMessage: userMessage || PaymentError.getDefaultUserMessage(paymentCode),
      isRetryable: PaymentError.isRetryableError(paymentCode),
      originalError,
    });

    this.name = 'PaymentError';
    this.paymentCode = paymentCode;
    this.provider = provider;
    this.declineCode = declineCode;
  }

  private static getDefaultUserMessage(code: PaymentErrorCode): string {
    switch (code) {
      case 'card_declined':
        return 'Your card was declined. Please try a different payment method or contact your bank.';
      case 'insufficient_funds':
        return 'Insufficient funds. Please check your account balance or try a different card.';
      case 'expired_card':
        return 'Your card has expired. Please use a different card or update your payment information.';
      case 'invalid_card':
        return 'Invalid card information. Please check your card details and try again.';
      case 'processing_error':
        return 'Payment processing failed. Please try again in a few moments.';
      case 'authentication_required':
        return 'Additional authentication required. Please complete the verification process.';
      case 'payment_method_unavailable':
        return 'This payment method is currently unavailable. Please try a different method.';
      case 'amount_too_large':
        return 'Payment amount exceeds the limit. Please contact support for assistance.';
      case 'amount_too_small':
        return 'Payment amount is below the minimum required. Please adjust your order.';
      case 'currency_not_supported':
        return 'Currency not supported. Please contact support for assistance.';
      case 'payment_timeout':
        return 'Payment timed out. Please try again.';
      case 'network_error':
        return 'Network error during payment. Please check your connection and try again.';
      default:
        return 'Payment failed. Please try again or use a different payment method.';
    }
  }

  private static isRetryableError(code: PaymentErrorCode): boolean {
    const retryableCodes: PaymentErrorCode[] = [
      'processing_error',
      'payment_timeout',
      'network_error',
    ];
    return retryableCodes.includes(code);
  }

  /**
   * Create PaymentError from Stripe error
   */
  static fromStripeError(error: any): PaymentError {
    const stripeCodeMap: Record<string, PaymentErrorCode> = {
      'card_declined': 'card_declined',
      'insufficient_funds': 'insufficient_funds',
      'expired_card': 'expired_card',
      'incorrect_number': 'invalid_card',
      'incorrect_cvc': 'invalid_card',
      'incorrect_zip': 'invalid_card',
      'processing_error': 'processing_error',
      'authentication_required': 'authentication_required',
      'amount_too_large': 'amount_too_large',
      'amount_too_small': 'amount_too_small',
    };

    const paymentCode = stripeCodeMap[error.code] || 'unknown_error';
    
    return new PaymentError({
      message: `Stripe error: ${error.message}`,
      paymentCode,
      provider: 'stripe',
      declineCode: error.decline_code,
      originalError: error,
    });
  }

  /**
   * Create PaymentError from Razorpay error
   */
  static fromRazorpayError(error: any): PaymentError {
    const razorpayCodeMap: Record<string, PaymentErrorCode> = {
      'PAYMENT_DECLINED': 'card_declined',
      'INSUFFICIENT_FUNDS': 'insufficient_funds',
      'INVALID_CARD': 'invalid_card',
      'EXPIRED_CARD': 'expired_card',
      'PROCESSING_ERROR': 'processing_error',
      'AUTHENTICATION_REQUIRED': 'authentication_required',
    };

    const paymentCode = razorpayCodeMap[error.code] || 'unknown_error';
    
    return new PaymentError({
      message: `Razorpay error: ${error.description || error.message}`,
      paymentCode,
      provider: 'razorpay',
      originalError: error,
    });
  }

  /**
   * Create PaymentError from generic payment failure
   */
  static fromGenericError(error: Error | string, provider?: 'stripe' | 'razorpay'): PaymentError {
    const message = typeof error === 'string' ? error : error.message;
    
    return new PaymentError({
      message,
      paymentCode: 'unknown_error',
      provider: provider || 'unknown',
      originalError: typeof error === 'string' ? undefined : error,
    });
  }

  /**
   * Get user-friendly suggestions for resolving the payment error
   */
  getSuggestions(): string[] {
    switch (this.paymentCode) {
      case 'card_declined':
        return [
          'Try a different payment method',
          'Contact your bank to authorize the payment',
          'Check if your card supports online payments',
        ];
      case 'insufficient_funds':
        return [
          'Check your account balance',
          'Try a different card',
          'Use a different payment method',
        ];
      case 'expired_card':
        return [
          'Use a different card',
          'Update your payment information',
          'Contact your bank for a new card',
        ];
      case 'invalid_card':
        return [
          'Double-check your card number',
          'Verify the expiry date and CVV',
          'Try typing the information again',
        ];
      case 'processing_error':
      case 'payment_timeout':
        return [
          'Try again in a few moments',
          'Check your internet connection',
          'Use a different payment method if the issue persists',
        ];
      default:
        return [
          'Try again with the same payment method',
          'Use a different payment method',
          'Contact support if the issue persists',
        ];
    }
  }
}