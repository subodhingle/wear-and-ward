'use client';

/**
 * PaymentSection — simulated payment flow with loading overlay.
 *
 * Requirements: 10.5, 10.6, 10.7, 10.8, 22.2, 22.3
 *
 * - "Pay Now" button triggers a mock payment (10.5)
 * - Sets isCheckoutProcessing in useUIStore during processing (10.6)
 * - On success: calls onPaymentSuccess(mockOrderId) and clears cart (10.7)
 * - On failure: calls onPaymentFailure(errorMessage) and displays error (10.8)
 * - Full-page loading overlay during processing (22.2)
 * - Note: Payment integration ready for Razorpay/Stripe SDK (22.3)
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUIStore } from '@/stores/useUIStore';
import { useCartStore } from '@/stores/useCartStore';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface PaymentSectionProps {
  total: number;
  onPaymentSuccess: (orderId: string) => void;
  onPaymentFailure: (errorMessage: string) => void;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatPrice(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

function generateMockOrderId(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substr(2, 5).toUpperCase();
  return `WW-${timestamp}-${random}`;
}

// Simulate payment: 90% success rate
function simulatePayment(): Promise<{ success: boolean; orderId?: string; error?: string }> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const isSuccess = Math.random() > 0.1; // 90% success
      if (isSuccess) {
        resolve({ success: true, orderId: generateMockOrderId() });
      } else {
        resolve({ success: false, error: 'Payment declined. Please try again.' });
      }
    }, 2000);
  });
}

// ---------------------------------------------------------------------------
// Loading overlay
// ---------------------------------------------------------------------------

function PaymentLoadingOverlay() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-white/90 backdrop-blur-sm"
      role="status"
      aria-live="assertive"
      aria-label="Processing your payment"
    >
      <div className="text-center">
        {/* Spinner */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-12 h-12 border-2 border-brand-primary/20 border-t-brand-primary rounded-full mx-auto mb-4"
          aria-hidden="true"
        />
        <p className="font-serif text-xl text-brand-primary mb-1">Processing your payment…</p>
        <p className="font-sans text-sm text-brand-primary/60">Please do not close this window</p>
      </div>
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// PaymentSection component
// ---------------------------------------------------------------------------

export default function PaymentSection({
  total,
  onPaymentSuccess,
  onPaymentFailure,
}: PaymentSectionProps) {
  const { isCheckoutProcessing, setCheckoutProcessing, addToast } = useUIStore();
  const { clearCart } = useCartStore();
  const [paymentError, setPaymentError] = useState<string | null>(null);

  async function handlePayNow() {
    setPaymentError(null);
    setCheckoutProcessing(true);

    try {
      const result = await simulatePayment();

      if (result.success && result.orderId) {
        // Success: clear cart and notify parent
        clearCart();
        addToast({ type: 'success', message: 'Payment successful! Your order has been placed.' });
        onPaymentSuccess(result.orderId);
      } else {
        // Failure: show error
        const errorMsg = result.error ?? 'Payment failed. Please try again.';
        setPaymentError(errorMsg);
        addToast({ type: 'error', message: errorMsg });
        onPaymentFailure(errorMsg);
      }
    } catch {
      const errorMsg = 'An unexpected error occurred. Please try again.';
      setPaymentError(errorMsg);
      addToast({ type: 'error', message: errorMsg });
      onPaymentFailure(errorMsg);
    } finally {
      setCheckoutProcessing(false);
    }
  }

  return (
    <>
      {/* Full-page loading overlay */}
      <AnimatePresence>
        {isCheckoutProcessing && <PaymentLoadingOverlay />}
      </AnimatePresence>

      <div className="mt-6 space-y-4">
        <h2 className="font-serif text-2xl text-brand-primary">Payment</h2>

        {/* Payment error */}
        {paymentError && (
          <div
            role="alert"
            aria-live="assertive"
            className="p-4 bg-red-50 border border-red-200 rounded-sm"
          >
            <p className="font-sans text-sm text-red-600">{paymentError}</p>
          </div>
        )}

        {/* Order total summary */}
        <div className="p-4 bg-brand-primary/5 rounded-sm flex items-center justify-between">
          <span className="font-sans text-sm text-brand-primary/70">Amount to pay</span>
          <span className="font-sans text-lg font-bold text-brand-primary">
            {formatPrice(total)}
          </span>
        </div>

        {/* Pay Now button — Req 27.3, 27.5: loading spinner + disabled during processing */}
        <button
          type="button"
          onClick={handlePayNow}
          disabled={isCheckoutProcessing}
          aria-disabled={isCheckoutProcessing}
          aria-busy={isCheckoutProcessing}
          aria-label={isCheckoutProcessing ? 'Processing payment…' : `Pay ${formatPrice(total)} now`}
          className="w-full py-4 px-6 bg-brand-primary text-brand-secondary font-sans font-medium text-base rounded-sm hover:opacity-90 active:scale-[0.98] transition-all duration-300 shadow-soft-sm min-h-[44px] disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100 flex items-center justify-center gap-2"
        >
          {isCheckoutProcessing ? (
            <>
              {/* Spinner — Req 27.3 */}
              <span
                className="inline-block w-5 h-5 border-2 border-brand-secondary/40 border-t-brand-secondary rounded-full animate-spin"
                aria-hidden="true"
              />
              <span>Processing…</span>
            </>
          ) : (
            `Pay ${formatPrice(total)}`
          )}
        </button>

        {/* Integration note */}
        <p className="font-sans text-xs text-brand-primary/40 text-center">
          Payment integration ready for Razorpay/Stripe SDK · Secure &amp; encrypted
        </p>
      </div>
    </>
  );
}
