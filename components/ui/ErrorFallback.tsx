'use client';

/**
 * ErrorFallback — Reusable error fallback UI component.
 *
 * Requirements: 17.1, 17.6
 *
 * - Displays error title and message
 * - Provides "Refresh Page" button
 * - Optional "Go Home" link
 * - Brand-consistent styling
 */

import Link from 'next/link';

interface ErrorFallbackProps {
  /** Error title */
  title?: string;
  /** Error message */
  message?: string;
  /** Show "Go Home" link */
  showHomeLink?: boolean;
  /** Custom action button text */
  actionText?: string;
  /** Custom action button handler */
  onAction?: () => void;
}

export default function ErrorFallback({
  title = 'Something went wrong',
  message = 'An unexpected error occurred. Please try again.',
  showHomeLink = true,
  actionText = 'Refresh Page',
  onAction,
}: ErrorFallbackProps) {
  const handleAction = () => {
    if (onAction) {
      onAction();
    } else {
      // Default action: refresh the page
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-primary px-4">
      <div className="max-w-md w-full text-center">
        {/* Error Icon */}
        <div className="mb-6">
          <svg
            className="w-16 h-16 mx-auto text-brand-secondary"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            role="img"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>

        {/* Error Title */}
        <h1 className="text-3xl font-serif font-bold text-brand-secondary mb-4">
          {title}
        </h1>

        {/* Error Message */}
        <p className="text-brand-secondary/80 mb-8 text-body-base">
          {message}
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={handleAction}
            className="px-6 py-3 bg-brand-secondary text-brand-primary font-semibold rounded-sm hover:bg-brand-secondary/90 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-brand-secondary focus:ring-offset-2 focus:ring-offset-brand-primary"
          >
            {actionText}
          </button>

          {showHomeLink && (
            <Link
              href="/"
              className="px-6 py-3 border-2 border-brand-secondary text-brand-secondary font-semibold rounded-sm hover:bg-brand-secondary/10 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-brand-secondary focus:ring-offset-2 focus:ring-offset-brand-primary"
            >
              Go Home
            </Link>
          )}
        </div>

        {/* Additional Help Text */}
        <p className="mt-8 text-sm text-brand-secondary/60">
          If the problem persists, please contact support.
        </p>
      </div>
    </div>
  );
}
