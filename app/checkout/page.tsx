'use client';

/**
 * Checkout page — collects delivery details and processes payment.
 *
 * Requirements: 10.1, 10.4
 *
 * - Navigated to from cart via "Proceed to Checkout" (10.1)
 * - Displays CheckoutForm for delivery details (10.2, 10.3)
 * - Displays OrderSummary sidebar with all cart items and totals (10.4)
 * - Displays PaymentSection after form is submitted (10.5–10.8)
 * - Redirects to /order/confirmation on successful payment (10.7)
 * - Redirects to /cart if cart is empty
 */

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCartStore } from '@/stores/useCartStore';
import { useHydration } from '@/hooks/useHydration';
import CheckoutForm, { type CheckoutFormData } from '@/components/checkout/CheckoutForm';
import OrderSummary from '@/components/checkout/OrderSummary';
import PaymentSection from '@/components/checkout/PaymentSection';

// ---------------------------------------------------------------------------
// Checkout page skeleton
// ---------------------------------------------------------------------------

function CheckoutSkeleton() {
  return (
    <div className="animate-pulse" aria-label="Loading checkout" aria-busy="true">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-12">
        <div className="lg:col-span-3 space-y-4">
          <div className="h-8 bg-brand-secondary/20 rounded w-1/3" />
          <div className="h-12 bg-brand-secondary/20 rounded" />
          <div className="h-12 bg-brand-secondary/20 rounded" />
          <div className="h-12 bg-brand-secondary/20 rounded" />
          <div className="h-12 bg-brand-secondary/20 rounded" />
        </div>
        <div className="lg:col-span-2 h-80 bg-brand-secondary/20 rounded-sm" />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Checkout page
// ---------------------------------------------------------------------------

export default function CheckoutPage() {
  const router = useRouter();
  const isHydrated = useHydration();
  const { items, total } = useCartStore();

  // Track whether the delivery form has been submitted (show payment section)
  const [formData, setFormData] = useState<CheckoutFormData | null>(null);
  const [isSubmittingForm, setIsSubmittingForm] = useState(false);

  // Redirect to cart if cart is empty (after hydration)
  useEffect(() => {
    if (isHydrated && items.length === 0) {
      router.replace('/cart');
    }
  }, [isHydrated, items.length, router]);

  function handleFormSubmit(data: CheckoutFormData) {
    setIsSubmittingForm(true);
    // Small delay to show processing state, then reveal payment section
    setTimeout(() => {
      setFormData(data);
      setIsSubmittingForm(false);
    }, 300);
  }

  function handlePaymentSuccess(orderId: string) {
    // Navigate to confirmation page with order details
    const params = new URLSearchParams({
      orderId,
      name: formData?.fullName ?? '',
      email: formData?.email ?? '',
    });
    router.push(`/order/confirmation?${params.toString()}`);
  }

  function handlePaymentFailure(_errorMessage: string) {
    // Error is displayed inline by PaymentSection; no navigation needed
  }

  return (
    <main className="bg-white min-h-screen" aria-label="Checkout">
      <div className="container-brand py-8 md:py-12 lg:py-16">
        {/* Page header */}
        <div className="mb-8 md:mb-10">
          <p className="text-brand-primary/60 text-sm font-sans tracking-[0.2em] uppercase mb-2">
            Wear &amp; Ward
          </p>
          <h1 className="font-serif text-4xl md:text-5xl text-brand-primary">Checkout</h1>
        </div>

        {/* Breadcrumb */}
        <nav aria-label="Checkout steps" className="mb-8">
          <ol className="flex items-center gap-2 font-sans text-sm text-brand-primary/60">
            <li>
              <a href="/cart" className="hover:text-brand-primary transition-colors">
                Cart
              </a>
            </li>
            <li aria-hidden="true" className="text-brand-primary/30">
              /
            </li>
            <li className="text-brand-primary font-medium" aria-current="step">
              {formData ? 'Payment' : 'Delivery'}
            </li>
          </ol>
        </nav>

        {/* Content — wait for hydration */}
        {!isHydrated ? (
          <CheckoutSkeleton />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-12">
            {/* Left column: form + payment */}
            <section className="lg:col-span-3" aria-label="Checkout form">
              {!formData ? (
                /* Step 1: Delivery details */
                <CheckoutForm
                  onSubmit={handleFormSubmit}
                  isSubmitting={isSubmittingForm}
                />
              ) : (
                /* Step 2: Payment */
                <div className="space-y-6">
                  {/* Delivery summary (read-only) */}
                  <div
                    className="p-4 bg-brand-primary/5 rounded-sm"
                    aria-label="Delivery details summary"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h2 className="font-sans text-sm font-semibold text-brand-primary/60 uppercase tracking-widest">
                        Delivering to
                      </h2>
                      <button
                        type="button"
                        onClick={() => setFormData(null)}
                        className="font-sans text-xs text-brand-primary underline hover:no-underline"
                        aria-label="Edit delivery details"
                      >
                        Edit
                      </button>
                    </div>
                    <p className="font-sans text-sm text-brand-primary font-medium">
                      {formData.fullName}
                    </p>
                    <p className="font-sans text-sm text-brand-primary/70">
                      {formData.line1}
                      {formData.line2 ? `, ${formData.line2}` : ''}
                    </p>
                    <p className="font-sans text-sm text-brand-primary/70">
                      {formData.city}, {formData.state} – {formData.postalCode}
                    </p>
                    <p className="font-sans text-sm text-brand-primary/70 mt-1">
                      {formData.email} · {formData.phone}
                    </p>
                  </div>

                  {/* Payment section */}
                  <PaymentSection
                    total={total}
                    onPaymentSuccess={handlePaymentSuccess}
                    onPaymentFailure={handlePaymentFailure}
                  />
                </div>
              )}
            </section>

            {/* Right column: order summary */}
            <aside className="lg:col-span-2" aria-label="Order summary">
              <OrderSummary />
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
