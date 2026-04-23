/**
 * usePaymentError — React hook for handling payment-specific errors.
 *
 * Requirements: 10.8, 17.3
 *
 * - Specialized handling for payment errors
 * - User-friendly error messages and suggestions
 * - Integration with payment providers
 */

import { useCallback, useState } from 'react';
import { PaymentError, type PaymentErrorCode } from '@/lib/errors/PaymentError';
import { logError } from '@/lib/errors';
import { useUIStore } from '@/stores/useUIStore';

interface UsePaymentErrorReturn {
  /** Current payment error */
  paymentError: PaymentError | null;
  /** Whether there's an active payment error */
  hasPaymentError: boolean;
  /** Handle a payment error */
  handlePaymentError: (error: unknown, context?: Record<string, any>) => void;
  /** Clear the current payment error */
  clearPaymentError: () => void;
  /** Show payment error as toast */
  showPaymentErrorToast: (error: unknown, context?: Record<string, any>) => void;
  /** Get suggestions for resolving the current error */
  getErrorSuggestions: () => string[];
}

export function usePaymentError(): UsePaymentErrorReturn {
  const [paymentError, setPaymentError] = useState<PaymentError | null>(null);
  const addToast = useUIStore(state => state.addToast);

  const handlePaymentError = useCallback((
    error: unknown,
    context?: Record<string, any>
  ) => {
    let processedError: PaymentError;

    if (error instanceof PaymentError) {
      processedError = error;
    } else if (isStripeError(error)) {
      processedError = PaymentError.fromStripeError(error);
    } else if (isRazorpayError(error)) {
      processedError = PaymentError.fromRazorpayError(error);
    } else {
      const errorInput = (error as any) instanceof Error ? (error as Error) : String(error);
      processedError = PaymentError.fromGenericError(errorInput);
    }

    // Log the error
    logError(processedError, {
      ...context,
      paymentCode: processedError.paymentCode,
      provider: processedError.provider,
      declineCode: processedError.declineCode,
    });

    setPaymentError(processedError);
  }, []);

  const clearPaymentError = useCallback(() => {
    setPaymentError(null);
  }, []);

  const showPaymentErrorToast = useCallback((
    error: unknown,
    context?: Record<string, any>
  ) => {
    handlePaymentError(error, context);
    
    if (paymentError) {
      addToast({
        type: 'error',
        message: paymentError.userMessage,
        duration: 7000, // Longer duration for payment errors
      });
    }
  }, [handlePaymentError, paymentError, addToast]);

  const getErrorSuggestions = useCallback(() => {
    return paymentError?.getSuggestions() || [];
  }, [paymentError]);

  return {
    paymentError,
    hasPaymentError: paymentError !== null,
    handlePaymentError,
    clearPaymentError,
    showPaymentErrorToast,
    getErrorSuggestions,
  };
}

/**
 * Check if error is from Stripe
 */
function isStripeError(error: unknown): error is any {
  return (
    typeof error === 'object' &&
    error !== null &&
    'type' in error &&
    typeof (error as any).type === 'string' &&
    (error as any).type.startsWith('stripe')
  );
}

/**
 * Check if error is from Razorpay
 */
function isRazorpayError(error: unknown): error is any {
  return (
    typeof error === 'object' &&
    error !== null &&
    ('razorpay_payment_id' in error || 'razorpay_order_id' in error || 'code' in error)
  );
}

/**
 * Hook for handling payment processing with error management
 */
export function usePaymentProcessor() {
  const { handlePaymentError, clearPaymentError } = usePaymentError();
  const setCheckoutProcessing = useUIStore(state => state.setCheckoutProcessing);

  const processPayment = useCallback(async <T>(
    paymentOperation: () => Promise<T>,
    options?: {
      onSuccess?: (result: T) => void;
      onError?: (error: PaymentError) => void;
      context?: Record<string, any>;
    }
  ): Promise<T | null> => {
    try {
      setCheckoutProcessing(true);
      clearPaymentError();

      const result = await paymentOperation();
      
      if (options?.onSuccess) {
        options.onSuccess(result);
      }

      return result;
    } catch (error) {
      handlePaymentError(error, options?.context);
      
      if (options?.onError && error instanceof PaymentError) {
        options.onError(error);
      }

      return null;
    } finally {
      setCheckoutProcessing(false);
    }
  }, [handlePaymentError, clearPaymentError, setCheckoutProcessing]);

  return { processPayment };
}