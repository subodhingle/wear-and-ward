import type { Product, Cart, Order, ProductConfig } from '../../types';
import {
  ProductSchema,
  CartSchema,
  OrderSchema,
  ProductConfigSchema,
} from './schemas';

// ============================================================
// Validation Result Type
// ============================================================

export type ValidationResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

// ============================================================
// Helper: format Zod errors into a human-readable string
// ============================================================

function formatZodError(error: import('zod').ZodError): string {
  const flattened = error.flatten();

  const messages: string[] = [];

  // Form-level errors
  if (flattened.formErrors.length > 0) {
    messages.push(...flattened.formErrors);
  }

  // Field-level errors
  for (const [field, fieldErrors] of Object.entries(flattened.fieldErrors)) {
    if (fieldErrors && fieldErrors.length > 0) {
      messages.push(`${field}: ${fieldErrors.join(', ')}`);
    }
  }

  // If flatten didn't capture nested errors well, fall back to issues list
  if (messages.length === 0) {
    for (const issue of error.issues) {
      const path = issue.path.length > 0 ? issue.path.join('.') + ': ' : '';
      messages.push(`${path}${issue.message}`);
    }
  }

  return messages.join('; ');
}

// ============================================================
// Validation Functions
// ============================================================

/**
 * Validates an unknown value as a Product.
 * Returns { success: true, data } on success or { success: false, error } with
 * a descriptive message like "price: Expected number, received string".
 */
export function validateProduct(data: unknown): ValidationResult<Product> {
  const result = ProductSchema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data as Product };
  }
  return { success: false, error: formatZodError(result.error) };
}

/**
 * Validates an unknown value as a Cart.
 */
export function validateCart(data: unknown): ValidationResult<Cart> {
  const result = CartSchema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data as Cart };
  }
  return { success: false, error: formatZodError(result.error) };
}

/**
 * Validates an unknown value as an Order.
 */
export function validateOrder(data: unknown): ValidationResult<Order> {
  const result = OrderSchema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data as Order };
  }
  return { success: false, error: formatZodError(result.error) };
}

/**
 * Validates an unknown value as a ProductConfig.
 */
export function validateProductConfig(data: unknown): ValidationResult<ProductConfig> {
  const result = ProductConfigSchema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data as ProductConfig };
  }
  return { success: false, error: formatZodError(result.error) };
}
