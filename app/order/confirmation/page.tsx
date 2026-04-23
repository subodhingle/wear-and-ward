'use client';

/**
 * Order confirmation page — shown after successful payment.
 *
 * Requirements: 10.7
 *
 * - Displays order number and confirmation message (10.7)
 * - Displays order details and shipping information (10.7)
 * - Reads orderId, name, and email from URL search params
 * - Provides links to continue shopping
 */

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

function estimatedDelivery(): string {
  const date = new Date();
  date.setDate(date.getDate() + 5); // 5 business days
  return formatDate(date);
}

// ---------------------------------------------------------------------------
// Checkmark icon
// ---------------------------------------------------------------------------

function CheckCircleIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="64"
      height="64"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="text-brand-primary"
    >
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Confirmation content (reads search params)
// ---------------------------------------------------------------------------

function ConfirmationContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId') ?? 'WW-UNKNOWN';
  const customerName = searchParams.get('name') ?? 'Valued Customer';
  const customerEmail = searchParams.get('email') ?? '';

  const orderDate = formatDate(new Date());
  const deliveryDate = estimatedDelivery();

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-2xl mx-auto"
    >
      {/* Success icon */}
      <div className="flex justify-center mb-6" aria-hidden="true">
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.1, type: 'spring', stiffness: 200 }}
        >
          <CheckCircleIcon />
        </motion.div>
      </div>

      {/* Heading */}
      <div className="text-center mb-10">
        <h1 className="font-serif text-4xl md:text-5xl text-brand-primary mb-3">
          Order Confirmed!
        </h1>
        <p className="font-sans text-base text-brand-primary/70 max-w-md mx-auto">
          Thank you, {customerName.split(' ')[0]}. Your order has been placed and is being
          prepared with care.
        </p>
      </div>

      {/* Order details card */}
      <div
        className="bg-brand-primary/5 rounded-sm p-6 md:p-8 space-y-6"
        aria-label="Order details"
        data-testid="order-details"
      >
        {/* Order number */}
        <div className="flex items-center justify-between border-b border-brand-primary/10 pb-4">
          <div>
            <p className="font-sans text-xs text-brand-primary/50 uppercase tracking-widest mb-1">
              Order Number
            </p>
            <p
              className="font-sans text-lg font-bold text-brand-primary tracking-wide"
              data-testid="order-number"
            >
              {orderId}
            </p>
          </div>
          <div className="text-right">
            <p className="font-sans text-xs text-brand-primary/50 uppercase tracking-widest mb-1">
              Order Date
            </p>
            <p className="font-sans text-sm text-brand-primary">{orderDate}</p>
          </div>
        </div>

        {/* Delivery info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <p className="font-sans text-xs text-brand-primary/50 uppercase tracking-widest mb-2">
              Estimated Delivery
            </p>
            <p className="font-sans text-sm font-medium text-brand-primary">{deliveryDate}</p>
            <p className="font-sans text-xs text-brand-primary/50 mt-1">
              Standard shipping · ₹100
            </p>
          </div>

          {customerEmail && (
            <div>
              <p className="font-sans text-xs text-brand-primary/50 uppercase tracking-widest mb-2">
                Confirmation Sent To
              </p>
              <p className="font-sans text-sm font-medium text-brand-primary break-all">
                {customerEmail}
              </p>
            </div>
          )}
        </div>

        {/* What's next */}
        <div className="border-t border-brand-primary/10 pt-4">
          <p className="font-sans text-xs text-brand-primary/50 uppercase tracking-widest mb-3">
            What Happens Next
          </p>
          <ol className="space-y-2">
            {[
              'Your order is being reviewed and packed',
              'You will receive a shipping confirmation with tracking details',
              'Your order will arrive within 5–7 business days',
            ].map((step, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-brand-primary text-brand-secondary font-sans text-xs flex items-center justify-center mt-0.5">
                  {i + 1}
                </span>
                <span className="font-sans text-sm text-brand-primary/70">{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* CTA buttons */}
      <div className="flex flex-col sm:flex-row gap-4 mt-8 justify-center">
        <Link
          href="/collection"
          className="inline-flex items-center justify-center py-3 px-8 bg-brand-primary text-brand-secondary font-sans font-medium text-base rounded-sm hover:opacity-90 active:scale-[0.98] transition-all duration-300 shadow-soft-sm min-h-[44px]"
          aria-label="Continue shopping"
          data-testid="continue-shopping-link"
        >
          Continue Shopping
        </Link>
        <Link
          href="/"
          className="inline-flex items-center justify-center py-3 px-8 border border-brand-primary/30 text-brand-primary font-sans font-medium text-base rounded-sm hover:bg-brand-primary/5 active:scale-[0.98] transition-all duration-300 min-h-[44px]"
          aria-label="Return to home page"
        >
          Back to Home
        </Link>
      </div>

      {/* Support note */}
      <p className="font-sans text-xs text-brand-primary/40 text-center mt-8">
        Questions? Contact us at{' '}
        <a
          href="mailto:support@wearandward.com"
          className="underline hover:text-brand-primary/60 transition-colors"
        >
          support@wearandward.com
        </a>
      </p>
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// Page — wraps content in Suspense (required for useSearchParams in App Router)
// ---------------------------------------------------------------------------

export default function OrderConfirmationPage() {
  return (
    <main className="bg-white min-h-screen" aria-label="Order confirmation">
      <div className="container-brand py-12 md:py-20">
        <Suspense
          fallback={
            <div className="flex justify-center py-24" aria-label="Loading confirmation" aria-busy="true">
              <div className="w-10 h-10 border-2 border-brand-primary/20 border-t-brand-primary rounded-full animate-spin" />
            </div>
          }
        >
          <ConfirmationContent />
        </Suspense>
      </div>
    </main>
  );
}
