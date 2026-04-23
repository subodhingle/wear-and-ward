/**
 * Integration tests for the checkout flow.
 *
 * Requirements: 10.2, 10.3, 10.6, 10.8
 *
 * Test environment: Node (no DOM). Tests validate:
 *  - Checkout page source structure (form, order summary, payment section)
 *  - CheckoutForm component source (fields, validation, submit button)
 *  - CheckoutForm Zod schema validation (required fields, email, phone)
 *  - OrderSummary component source (items, subtotal, shipping, total)
 *  - PaymentSection component source (pay button, loading overlay, error handling)
 *  - Order confirmation page source (order number, delivery info, CTA links)
 *  - Payment simulation logic (success/failure states)
 */

import * as fs from 'fs';
import * as path from 'path';

// ---------------------------------------------------------------------------
// Mock localStorage (node test environment has no browser APIs)
// ---------------------------------------------------------------------------
const localStorageStore = new Map<string, string>();

Object.defineProperty(global, 'localStorage', {
  value: {
    getItem: (key: string) => localStorageStore.get(key) ?? null,
    setItem: (key: string, value: string) => localStorageStore.set(key, value),
    removeItem: (key: string) => localStorageStore.delete(key),
    clear: () => localStorageStore.clear(),
    get length() {
      return localStorageStore.size;
    },
    key: (index: number) => Array.from(localStorageStore.keys())[index] ?? null,
  },
  writable: true,
});

// ---------------------------------------------------------------------------
// Imports (after localStorage mock)
// ---------------------------------------------------------------------------
import { CheckoutFormSchema } from '@/components/checkout/CheckoutForm';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function readSrc(relativePath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relativePath), 'utf-8');
}

function validFormData() {
  return {
    fullName: 'Arjun Sharma',
    email: 'arjun@example.com',
    phone: '+91 98765 43210',
    line1: '42 MG Road',
    line2: 'Flat 3B',
    city: 'Bengaluru',
    state: 'Karnataka',
    postalCode: '560001',
  };
}

// ===========================================================================
// Checkout page source structure (Req 10.1, 10.4)
// ===========================================================================

describe('Checkout page source structure', () => {
  const src = readSrc('app/checkout/page.tsx');

  it('is a client component', () => {
    expect(src).toContain("'use client'");
  });

  it('imports and renders CheckoutForm (Req 10.2)', () => {
    expect(src).toContain('CheckoutForm');
    expect(src).toContain('@/components/checkout/CheckoutForm');
  });

  it('imports and renders OrderSummary (Req 10.4)', () => {
    expect(src).toContain('OrderSummary');
    expect(src).toContain('@/components/checkout/OrderSummary');
  });

  it('imports and renders PaymentSection (Req 10.5)', () => {
    expect(src).toContain('PaymentSection');
    expect(src).toContain('@/components/checkout/PaymentSection');
  });

  it('uses useCartStore for cart state', () => {
    expect(src).toContain('useCartStore');
    expect(src).toContain('items');
    expect(src).toContain('total');
  });

  it('uses useHydration to prevent SSR mismatch', () => {
    expect(src).toContain('useHydration');
    expect(src).toContain('isHydrated');
  });

  it('redirects to /cart when cart is empty', () => {
    expect(src).toContain('/cart');
    expect(src).toContain('router.replace');
  });

  it('navigates to /order/confirmation on payment success (Req 10.7)', () => {
    expect(src).toContain('/order/confirmation');
    expect(src).toContain('handlePaymentSuccess');
  });

  it('handles payment failure without navigation (Req 10.8)', () => {
    expect(src).toContain('handlePaymentFailure');
  });

  it('has accessible main landmark with aria-label', () => {
    expect(src).toContain('aria-label="Checkout"');
  });

  it('has a page heading "Checkout"', () => {
    expect(src).toContain('>Checkout<');
  });

  it('shows delivery summary with edit button after form submission', () => {
    expect(src).toContain('Delivering to');
    expect(src).toContain('Edit');
    expect(src).toContain('setFormData(null)');
  });

  it('passes total to PaymentSection', () => {
    expect(src).toContain('total={total}');
  });
});

// ===========================================================================
// CheckoutForm component source (Req 10.2, 10.3, 21.6)
// ===========================================================================

describe('CheckoutForm component source', () => {
  const src = readSrc('components/checkout/CheckoutForm.tsx');

  it('is a client component', () => {
    expect(src).toContain("'use client'");
  });

  /**
   * Req 10.2 — All required shipping fields must be present.
   */
  it('has fullName field (Req 10.2)', () => {
    expect(src).toContain('fullName');
    expect(src).toContain('Full Name');
  });

  it('has email field (Req 10.2)', () => {
    expect(src).toContain('email');
    expect(src).toContain('Email');
  });

  it('has phone field (Req 10.2)', () => {
    expect(src).toContain('phone');
    expect(src).toContain('Phone');
  });

  it('has address line1 field (Req 10.2)', () => {
    expect(src).toContain('line1');
    expect(src).toContain('Address Line 1');
  });

  it('has optional address line2 field (Req 10.2)', () => {
    expect(src).toContain('line2');
    expect(src).toContain('Address Line 2');
  });

  it('has city field (Req 10.2)', () => {
    expect(src).toContain('city');
    expect(src).toContain('City');
  });

  it('has state field (Req 10.2)', () => {
    expect(src).toContain('state');
    expect(src).toContain('State');
  });

  it('has postalCode field (Req 10.2)', () => {
    expect(src).toContain('postalCode');
    expect(src).toContain('Postal Code');
  });

  /**
   * Req 10.3 — Submit button disabled until form is valid.
   */
  it('submit button is disabled when form is invalid (Req 10.3)', () => {
    expect(src).toContain('disabled={!isFormValid');
    expect(src).toContain('isFormValid');
  });

  /**
   * Req 21.6 — Inline validation errors.
   */
  it('displays inline validation errors (Req 21.6)', () => {
    expect(src).toContain('role="alert"');
    expect(src).toContain('errors.');
    expect(src).toContain('touched.');
  });

  it('uses Zod for validation', () => {
    expect(src).toContain('zod');
    expect(src).toContain('CheckoutFormSchema');
    expect(src).toContain('safeParse');
  });

  it('uses AddressSchema from validation library', () => {
    expect(src).toContain('AddressSchema');
    expect(src).toContain('@/lib/validation/schemas');
  });

  it('has accessible form with aria-label', () => {
    expect(src).toContain('aria-label="Checkout form"');
  });

  it('has accessible input fields with aria-required and aria-invalid', () => {
    expect(src).toContain('aria-required');
    expect(src).toContain('aria-invalid');
  });

  it('calls onSubmit with form data on valid submission', () => {
    expect(src).toContain('onSubmit(values)');
  });

  it('marks all fields as touched on submit attempt', () => {
    expect(src).toContain('allTouched');
    expect(src).toContain('setTouched');
  });
});

// ===========================================================================
// CheckoutForm Zod schema validation (Req 10.3)
// ===========================================================================

describe('CheckoutFormSchema validation (Req 10.3)', () => {
  /**
   * Req 10.3 — All required fields must be filled.
   */
  it('accepts a fully valid form submission', () => {
    const result = CheckoutFormSchema.safeParse(validFormData());
    expect(result.success).toBe(true);
  });

  it('rejects empty fullName', () => {
    const result = CheckoutFormSchema.safeParse({ ...validFormData(), fullName: '' });
    expect(result.success).toBe(false);
    if (!result.success) {
      const fields = result.error.issues.map((i) => i.path[0]);
      expect(fields).toContain('fullName');
    }
  });

  it('rejects invalid email address', () => {
    const result = CheckoutFormSchema.safeParse({ ...validFormData(), email: 'not-an-email' });
    expect(result.success).toBe(false);
    if (!result.success) {
      const fields = result.error.issues.map((i) => i.path[0]);
      expect(fields).toContain('email');
    }
  });

  it('rejects phone number shorter than 10 digits', () => {
    const result = CheckoutFormSchema.safeParse({ ...validFormData(), phone: '12345' });
    expect(result.success).toBe(false);
    if (!result.success) {
      const fields = result.error.issues.map((i) => i.path[0]);
      expect(fields).toContain('phone');
    }
  });

  it('rejects empty address line1', () => {
    const result = CheckoutFormSchema.safeParse({ ...validFormData(), line1: '' });
    expect(result.success).toBe(false);
    if (!result.success) {
      const fields = result.error.issues.map((i) => i.path[0]);
      expect(fields).toContain('line1');
    }
  });

  it('rejects empty city', () => {
    const result = CheckoutFormSchema.safeParse({ ...validFormData(), city: '' });
    expect(result.success).toBe(false);
    if (!result.success) {
      const fields = result.error.issues.map((i) => i.path[0]);
      expect(fields).toContain('city');
    }
  });

  it('rejects empty state', () => {
    const result = CheckoutFormSchema.safeParse({ ...validFormData(), state: '' });
    expect(result.success).toBe(false);
    if (!result.success) {
      const fields = result.error.issues.map((i) => i.path[0]);
      expect(fields).toContain('state');
    }
  });

  it('rejects empty postalCode', () => {
    const result = CheckoutFormSchema.safeParse({ ...validFormData(), postalCode: '' });
    expect(result.success).toBe(false);
    if (!result.success) {
      const fields = result.error.issues.map((i) => i.path[0]);
      expect(fields).toContain('postalCode');
    }
  });

  it('allows optional line2 to be omitted', () => {
    const { line2: _line2, ...withoutLine2 } = validFormData();
    const result = CheckoutFormSchema.safeParse(withoutLine2);
    expect(result.success).toBe(true);
  });

  it('allows optional line2 to be an empty string', () => {
    const result = CheckoutFormSchema.safeParse({ ...validFormData(), line2: '' });
    expect(result.success).toBe(true);
  });

  it('rejects phone with non-numeric characters (letters)', () => {
    const result = CheckoutFormSchema.safeParse({ ...validFormData(), phone: 'abcdefghij' });
    expect(result.success).toBe(false);
  });

  it('accepts phone with country code and spaces', () => {
    const result = CheckoutFormSchema.safeParse({
      ...validFormData(),
      phone: '+91 98765 43210',
    });
    expect(result.success).toBe(true);
  });
});

// ===========================================================================
// OrderSummary component source (Req 10.4)
// ===========================================================================

describe('OrderSummary component source', () => {
  const src = readSrc('components/checkout/OrderSummary.tsx');

  it('is a client component', () => {
    expect(src).toContain("'use client'");
  });

  /**
   * Req 10.4 — Displays all cart items with quantities and prices.
   */
  it('displays cart items from useCartStore (Req 10.4)', () => {
    expect(src).toContain('useCartStore');
    expect(src).toContain('items.map');
    expect(src).toContain('item.name');
    expect(src).toContain('item.quantity');
    expect(src).toContain('item.subtotal');
  });

  it('displays item image using Next.js Image (Req 10.4)', () => {
    expect(src).toContain('next/image');
    expect(src).toContain('item.image');
  });

  it('displays item color and size (Req 10.4)', () => {
    expect(src).toContain('item.color');
    expect(src).toContain('item.size');
  });

  /**
   * Req 10.4 — Displays subtotal, shipping, and total.
   */
  it('displays subtotal (Req 10.4)', () => {
    expect(src).toContain('subtotal');
    expect(src).toContain('Subtotal');
  });

  it('displays ₹100 flat shipping (Req 10.4)', () => {
    expect(src).toContain('SHIPPING_COST');
    expect(src).toContain('100');
    expect(src).toContain('Shipping');
  });

  it('displays total (Req 10.4)', () => {
    expect(src).toContain('total');
    expect(src).toContain('Total');
  });

  it('formats prices in INR currency', () => {
    expect(src).toContain('INR');
    expect(src).toContain('formatPrice');
  });

  it('has accessible aside with aria-label', () => {
    expect(src).toContain('aria-label="Order summary"');
  });
});

// ===========================================================================
// PaymentSection component source (Req 10.5, 10.6, 10.7, 10.8)
// ===========================================================================

describe('PaymentSection component source', () => {
  const src = readSrc('components/checkout/PaymentSection.tsx');

  it('is a client component', () => {
    expect(src).toContain("'use client'");
  });

  /**
   * Req 10.6 — Loading overlay during payment processing.
   */
  it('displays full-page loading overlay during processing (Req 10.6)', () => {
    expect(src).toContain('PaymentLoadingOverlay');
    expect(src).toContain('isCheckoutProcessing');
    expect(src).toContain('Processing your payment');
  });

  it('uses AnimatePresence for overlay animation', () => {
    expect(src).toContain('AnimatePresence');
    expect(src).toContain('framer-motion');
  });

  /**
   * Req 10.7 — Calls onPaymentSuccess with order ID on success.
   */
  it('calls onPaymentSuccess with orderId on success (Req 10.7)', () => {
    expect(src).toContain('onPaymentSuccess');
    expect(src).toContain('result.orderId');
  });

  it('clears cart on successful payment (Req 10.7)', () => {
    expect(src).toContain('clearCart');
  });

  /**
   * Req 10.8 — Displays error message on payment failure.
   */
  it('displays payment error message on failure (Req 10.8)', () => {
    expect(src).toContain('paymentError');
    expect(src).toContain('role="alert"');
    expect(src).toContain('onPaymentFailure');
  });

  it('uses useUIStore for checkout processing state', () => {
    expect(src).toContain('useUIStore');
    expect(src).toContain('setCheckoutProcessing');
  });

  it('disables Pay button during processing', () => {
    expect(src).toContain('disabled={isCheckoutProcessing}');
  });

  it('shows amount to pay in button label', () => {
    expect(src).toContain('formatPrice(total)');
    expect(src).toContain('Pay');
  });

  it('uses mock/simulated payment (documented)', () => {
    expect(src).toContain('simulatePayment');
    expect(src).toContain('mock');
  });

  it('generates a mock order ID on success', () => {
    expect(src).toContain('generateMockOrderId');
    expect(src).toContain('WW-');
  });

  it('adds toast notification on success and failure', () => {
    expect(src).toContain('addToast');
    expect(src).toContain('success');
    expect(src).toContain('error');
  });
});

// ===========================================================================
// Order confirmation page source (Req 10.7)
// ===========================================================================

describe('Order confirmation page source', () => {
  const src = readSrc('app/order/confirmation/page.tsx');

  it('is a client component', () => {
    expect(src).toContain("'use client'");
  });

  /**
   * Req 10.7 — Displays order number and confirmation message.
   */
  it('displays order number from URL params (Req 10.7)', () => {
    expect(src).toContain('orderId');
    expect(src).toContain('useSearchParams');
    expect(src).toContain('Order Number');
  });

  it('displays confirmation message (Req 10.7)', () => {
    expect(src).toContain('Order Confirmed');
  });

  /**
   * Req 10.7 — Displays order details and shipping information.
   */
  it('displays estimated delivery date (Req 10.7)', () => {
    expect(src).toContain('Estimated Delivery');
    expect(src).toContain('estimatedDelivery');
  });

  it('displays customer name from URL params (Req 10.7)', () => {
    expect(src).toContain('customerName');
    expect(src).toContain('name');
  });

  it('displays customer email from URL params (Req 10.7)', () => {
    expect(src).toContain('customerEmail');
    expect(src).toContain('email');
    expect(src).toContain('Confirmation Sent To');
  });

  it('displays what happens next steps', () => {
    expect(src).toContain('What Happens Next');
  });

  it('has a link to continue shopping', () => {
    expect(src).toContain('/collection');
    expect(src).toContain('Continue Shopping');
  });

  it('has a link back to home', () => {
    expect(src).toContain('href="/"');
    expect(src).toContain('Back to Home');
  });

  it('wraps useSearchParams in Suspense (App Router requirement)', () => {
    expect(src).toContain('Suspense');
    expect(src).toContain('ConfirmationContent');
  });

  it('has accessible main landmark with aria-label', () => {
    expect(src).toContain('aria-label="Order confirmation"');
  });

  it('uses Framer Motion for entrance animation', () => {
    expect(src).toContain('framer-motion');
    expect(src).toContain('motion.div');
  });
});

// ===========================================================================
// Payment simulation logic
// ===========================================================================

describe('Payment simulation logic', () => {
  const src = readSrc('components/checkout/PaymentSection.tsx');

  it('simulates payment with a timeout (async)', () => {
    expect(src).toContain('setTimeout');
    expect(src).toContain('Promise');
  });

  it('has a 90% success rate in simulation', () => {
    expect(src).toContain('0.1'); // Math.random() > 0.1
    expect(src).toContain('Math.random');
  });

  it('resolves with success: true and orderId on success', () => {
    expect(src).toContain('success: true');
    expect(src).toContain('orderId: generateMockOrderId()');
  });

  it('resolves with success: false and error message on failure', () => {
    expect(src).toContain('success: false');
    expect(src).toContain('Payment declined');
  });

  it('handles unexpected errors with a catch block', () => {
    expect(src).toContain('catch');
    expect(src).toContain('unexpected error');
  });

  it('resets isCheckoutProcessing in finally block', () => {
    expect(src).toContain('finally');
    expect(src).toContain('setCheckoutProcessing(false)');
  });
});

// ===========================================================================
// Checkout flow integration — end-to-end source validation
// ===========================================================================

describe('Checkout flow end-to-end source validation', () => {
  it('cart page links to /checkout via CartSummary (Req 10.1)', () => {
    const cartSrc = readSrc('components/cart/CartSummary.tsx');
    expect(cartSrc).toContain('/checkout');
    expect(cartSrc).toContain('Proceed to Checkout');
  });

  it('checkout page passes onPaymentSuccess to PaymentSection (Req 10.7)', () => {
    const checkoutSrc = readSrc('app/checkout/page.tsx');
    expect(checkoutSrc).toContain('onPaymentSuccess={handlePaymentSuccess}');
    expect(checkoutSrc).toContain('onPaymentFailure={handlePaymentFailure}');
  });

  it('checkout page passes form data to delivery summary display (Req 10.2)', () => {
    const checkoutSrc = readSrc('app/checkout/page.tsx');
    expect(checkoutSrc).toContain('formData.fullName');
    expect(checkoutSrc).toContain('formData.line1');
    expect(checkoutSrc).toContain('formData.city');
    expect(checkoutSrc).toContain('formData.state');
    expect(checkoutSrc).toContain('formData.postalCode');
    expect(checkoutSrc).toContain('formData.email');
    expect(checkoutSrc).toContain('formData.phone');
  });

  it('confirmation page reads orderId from URL params (Req 10.7)', () => {
    const confirmSrc = readSrc('app/order/confirmation/page.tsx');
    expect(confirmSrc).toContain("searchParams.get('orderId')");
    expect(confirmSrc).toContain("searchParams.get('name')");
    expect(confirmSrc).toContain("searchParams.get('email')");
  });

  it('checkout page encodes name and email in confirmation URL (Req 10.7)', () => {
    const checkoutSrc = readSrc('app/checkout/page.tsx');
    expect(checkoutSrc).toContain('URLSearchParams');
    expect(checkoutSrc).toContain('orderId');
    expect(checkoutSrc).toContain('formData?.fullName');
    expect(checkoutSrc).toContain('formData?.email');
  });
});
