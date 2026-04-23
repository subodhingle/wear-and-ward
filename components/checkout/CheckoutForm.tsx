'use client';

/**
 * CheckoutForm — collects customer and shipping details.
 *
 * Requirements: 10.2, 10.3, 21.6
 *
 * - Fields: Full Name, Email, Phone, Address Line 1, Address Line 2 (optional),
 *   City, State, Postal Code (10.2)
 * - Zod validation with inline error display (10.3, 21.6)
 * - Submit button disabled until form is valid (10.3)
 * - Calls onSubmit(formData) prop on valid submission (10.2)
 */

import { useState } from 'react';
import { z } from 'zod';
import { AddressSchema } from '@/lib/validation/schemas';

// ---------------------------------------------------------------------------
// Checkout form schema — extends AddressSchema with customer fields
// ---------------------------------------------------------------------------

export const CheckoutFormSchema = z.object({
  // Customer fields
  fullName: z.string().min(1, 'Full name is required'),
  email: z.string().email('Please enter a valid email address'),
  phone: z
    .string()
    .min(10, 'Phone number must be at least 10 digits')
    .regex(/^[0-9+\-\s()]+$/, 'Please enter a valid phone number'),

  // Address fields (from AddressSchema, country fixed to IN)
  line1: AddressSchema.shape.line1.min(1, 'Address line 1 is required'),
  line2: AddressSchema.shape.line2,
  city: AddressSchema.shape.city.min(1, 'City is required'),
  state: AddressSchema.shape.state.min(1, 'State is required'),
  postalCode: AddressSchema.shape.postalCode.min(1, 'Postal code is required'),
});

export type CheckoutFormData = z.infer<typeof CheckoutFormSchema>;

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface CheckoutFormProps {
  onSubmit: (formData: CheckoutFormData) => void;
  isSubmitting?: boolean;
}

// ---------------------------------------------------------------------------
// Field component
// ---------------------------------------------------------------------------

interface FieldProps {
  id: string;
  label: string;
  type?: string;
  placeholder?: string;
  required?: boolean;
  value: string;
  error?: string;
  onChange: (value: string) => void;
  autoComplete?: string;
}

function Field({
  id,
  label,
  type = 'text',
  placeholder,
  required = false,
  value,
  error,
  onChange,
  autoComplete,
}: FieldProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className="block font-sans text-sm font-medium text-brand-primary mb-1"
      >
        {label}
        {required && (
          <span className="text-red-500 ml-1" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        aria-required={required}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className="w-full px-4 py-3 border border-brand-primary/20 rounded-sm font-sans text-sm text-brand-primary bg-white focus:outline-none focus:border-brand-primary/60 transition-colors min-h-[44px]"
      />
      {error && (
        <p id={`${id}-error`} role="alert" className="font-sans text-xs text-red-500 mt-1">
          {error}
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// CheckoutForm component
// ---------------------------------------------------------------------------

const INITIAL_VALUES: CheckoutFormData = {
  fullName: '',
  email: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  postalCode: '',
};

export default function CheckoutForm({ onSubmit, isSubmitting = false }: CheckoutFormProps) {
  const [values, setValues] = useState<CheckoutFormData>(INITIAL_VALUES);
  const [errors, setErrors] = useState<Partial<Record<keyof CheckoutFormData, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof CheckoutFormData, boolean>>>({});

  // Validate the entire form and return errors
  function validate(data: CheckoutFormData): Partial<Record<keyof CheckoutFormData, string>> {
    const result = CheckoutFormSchema.safeParse(data);
    if (result.success) return {};

    const fieldErrors: Partial<Record<keyof CheckoutFormData, string>> = {};
    for (const issue of result.error.issues) {
      const field = issue.path[0] as keyof CheckoutFormData;
      if (!fieldErrors[field]) {
        fieldErrors[field] = issue.message;
      }
    }
    return fieldErrors;
  }

  // Check if form is valid (no errors)
  const currentErrors = validate(values);
  const isFormValid = Object.keys(currentErrors).length === 0;

  function handleChange(field: keyof CheckoutFormData, value: string) {
    const newValues = { ...values, [field]: value };
    setValues(newValues);

    // Re-validate touched fields
    if (touched[field]) {
      const newErrors = validate(newValues);
      setErrors((prev) => ({
        ...prev,
        [field]: newErrors[field],
      }));
    }
  }

  function handleBlur(field: keyof CheckoutFormData) {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const newErrors = validate(values);
    setErrors((prev) => ({
      ...prev,
      [field]: newErrors[field],
    }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    // Mark all fields as touched
    const allTouched = Object.keys(INITIAL_VALUES).reduce(
      (acc, key) => ({ ...acc, [key]: true }),
      {} as Record<keyof CheckoutFormData, boolean>
    );
    setTouched(allTouched);

    const validationErrors = validate(values);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length === 0) {
      onSubmit(values);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label="Checkout form"
      className="space-y-5"
    >
      <h2 className="font-serif text-2xl text-brand-primary mb-6">Delivery Details</h2>

      {/* Customer information */}
      <fieldset className="space-y-4">
        <legend className="font-sans text-sm font-semibold text-brand-primary/60 uppercase tracking-widest mb-3">
          Contact Information
        </legend>

        <Field
          id="fullName"
          label="Full Name"
          placeholder="Jane Doe"
          required
          value={values.fullName}
          error={touched.fullName ? errors.fullName : undefined}
          onChange={(v) => handleChange('fullName', v)}
          autoComplete="name"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field
            id="email"
            label="Email"
            type="email"
            placeholder="jane@example.com"
            required
            value={values.email}
            error={touched.email ? errors.email : undefined}
            onChange={(v) => handleChange('email', v)}
            autoComplete="email"
          />
          <Field
            id="phone"
            label="Phone"
            type="tel"
            placeholder="+91 98765 43210"
            required
            value={values.phone}
            error={touched.phone ? errors.phone : undefined}
            onChange={(v) => handleChange('phone', v)}
            autoComplete="tel"
          />
        </div>
      </fieldset>

      {/* Shipping address */}
      <fieldset className="space-y-4">
        <legend className="font-sans text-sm font-semibold text-brand-primary/60 uppercase tracking-widest mb-3">
          Shipping Address
        </legend>

        <Field
          id="line1"
          label="Address Line 1"
          placeholder="123 Main Street"
          required
          value={values.line1}
          error={touched.line1 ? errors.line1 : undefined}
          onChange={(v) => handleChange('line1', v)}
          autoComplete="address-line1"
        />

        <Field
          id="line2"
          label="Address Line 2 (optional)"
          placeholder="Apartment, suite, etc."
          value={values.line2 ?? ''}
          error={touched.line2 ? errors.line2 : undefined}
          onChange={(v) => handleChange('line2', v)}
          autoComplete="address-line2"
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field
            id="city"
            label="City"
            placeholder="Mumbai"
            required
            value={values.city}
            error={touched.city ? errors.city : undefined}
            onChange={(v) => handleChange('city', v)}
            autoComplete="address-level2"
          />
          <Field
            id="state"
            label="State"
            placeholder="Maharashtra"
            required
            value={values.state}
            error={touched.state ? errors.state : undefined}
            onChange={(v) => handleChange('state', v)}
            autoComplete="address-level1"
          />
          <Field
            id="postalCode"
            label="Postal Code"
            placeholder="400001"
            required
            value={values.postalCode}
            error={touched.postalCode ? errors.postalCode : undefined}
            onChange={(v) => handleChange('postalCode', v)}
            autoComplete="postal-code"
          />
        </div>
      </fieldset>

      {/* Submit button — disabled until form is valid */}
      <button
        type="submit"
        disabled={!isFormValid || isSubmitting}
        aria-disabled={!isFormValid || isSubmitting}
        className="w-full py-4 px-6 bg-brand-primary text-brand-secondary font-sans font-medium text-base rounded-sm hover:opacity-90 active:scale-[0.98] transition-all duration-300 shadow-soft-sm min-h-[44px] disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100"
      >
        {isSubmitting ? 'Processing…' : 'Continue to Payment'}
      </button>
    </form>
  );
}
