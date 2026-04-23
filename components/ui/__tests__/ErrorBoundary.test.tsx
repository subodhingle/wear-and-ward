/**
 * ErrorBoundary component tests
 *
 * Requirements: 17.1, 17.6
 *
 * Tests error boundary functionality, fallback UI rendering, and error logging
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import ErrorBoundary from '../ErrorBoundary';
import ErrorFallback from '../ErrorFallback';

// Mock console.error to avoid noise in test output
const originalConsoleError = console.error;
beforeAll(() => {
  console.error = jest.fn();
});

afterAll(() => {
  console.error = originalConsoleError;
});

// Mock window.gtag for analytics testing
const mockGtag = jest.fn();
Object.defineProperty(window, 'gtag', {
  value: mockGtag,
  writable: true,
});

// Mock window.location.reload
const mockReload = jest.fn();
delete (window as any).location;
(window as any).location = { reload: mockReload };

// Component that throws an error for testing
const ThrowError = ({ shouldThrow }: { shouldThrow: boolean }) => {
  if (shouldThrow) {
    throw new Error('Test error');
  }
  return <div>No error</div>;
};

describe('ErrorBoundary', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders children when there is no error', () => {
    render(
      <ErrorBoundary>
        <div>Test content</div>
      </ErrorBoundary>
    );

    expect(screen.getByText('Test content')).toBeInTheDocument();
  });

  it('renders fallback UI when an error occurs', () => {
    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    expect(screen.getByText('Test error')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /refresh page/i })).toBeInTheDocument();
  });

  it('renders custom fallback when provided', () => {
    const customFallback = <div>Custom error message</div>;

    render(
      <ErrorBoundary fallback={customFallback}>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(screen.getByText('Custom error message')).toBeInTheDocument();
    expect(screen.queryByText('Something went wrong')).not.toBeInTheDocument();
  });

  it('logs error to console when error occurs', () => {
    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(console.error).toHaveBeenCalledWith(
      'ErrorBoundary caught an error:',
      expect.any(Error),
      expect.any(Object)
    );
  });

  it('logs error to analytics when gtag is available', () => {
    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(mockGtag).toHaveBeenCalledWith('event', 'exception', {
      description: 'Test error',
      fatal: true,
    });
  });

  it('calls onError callback when provided', () => {
    const onError = jest.fn();

    render(
      <ErrorBoundary onError={onError}>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(onError).toHaveBeenCalledWith(
      expect.any(Error),
      expect.any(Object)
    );
  });

  it('handles analytics logging failure gracefully', () => {
    // Mock console.warn
    const originalWarn = console.warn;
    console.warn = jest.fn();

    // Mock gtag to throw an error
    mockGtag.mockImplementationOnce(() => {
      throw new Error('Analytics error');
    });

    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    // Should still render fallback UI despite analytics error
    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    expect(console.warn).toHaveBeenCalledWith(
      'Failed to log error to analytics:',
      expect.any(Error)
    );

    // Restore console.warn
    console.warn = originalWarn;
  });

  it('handles onError callback failure gracefully', () => {
    const onError = jest.fn(() => {
      throw new Error('Callback error');
    });

    render(
      <ErrorBoundary onError={onError}>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    // Should still render fallback UI despite callback error
    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    expect(console.error).toHaveBeenCalledWith(
      'Error in onError handler:',
      expect.any(Error)
    );
  });
});

describe('ErrorFallback', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders default error message', () => {
    render(<ErrorFallback />);

    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    expect(screen.getByText(/An unexpected error occurred/)).toBeInTheDocument();
  });

  it('renders custom title and message', () => {
    render(
      <ErrorFallback
        title="Custom Error"
        message="Custom error message"
      />
    );

    expect(screen.getByText('Custom Error')).toBeInTheDocument();
    expect(screen.getByText('Custom error message')).toBeInTheDocument();
  });

  it('renders refresh page button by default', () => {
    render(<ErrorFallback />);

    const refreshButton = screen.getByRole('button', { name: /refresh page/i });
    expect(refreshButton).toBeInTheDocument();
  });

  it('calls window.location.reload when refresh button is clicked', () => {
    // Mock window.location.reload to avoid JSDOM error
    const mockReload = jest.fn();
    Object.defineProperty(window, 'location', {
      value: { reload: mockReload },
      writable: true,
    });

    render(<ErrorFallback />);

    const refreshButton = screen.getByRole('button', { name: /refresh page/i });
    fireEvent.click(refreshButton);

    expect(mockReload).toHaveBeenCalled();
  });

  it('renders go home link by default', () => {
    render(<ErrorFallback />);

    const homeLink = screen.getByRole('link', { name: /go home/i });
    expect(homeLink).toBeInTheDocument();
    expect(homeLink).toHaveAttribute('href', '/');
  });

  it('hides go home link when showHomeLink is false', () => {
    render(<ErrorFallback showHomeLink={false} />);

    expect(screen.queryByRole('link', { name: /go home/i })).not.toBeInTheDocument();
  });

  it('renders custom action button', () => {
    const onAction = jest.fn();

    render(
      <ErrorFallback
        actionText="Try Again"
        onAction={onAction}
      />
    );

    const actionButton = screen.getByRole('button', { name: /try again/i });
    expect(actionButton).toBeInTheDocument();

    fireEvent.click(actionButton);
    expect(onAction).toHaveBeenCalled();
  });

  it('calls custom action instead of reload when provided', () => {
    const onAction = jest.fn();

    render(<ErrorFallback onAction={onAction} />);

    const refreshButton = screen.getByRole('button', { name: /refresh page/i });
    fireEvent.click(refreshButton);

    expect(onAction).toHaveBeenCalled();
    expect(mockReload).not.toHaveBeenCalled();
  });

  it('has proper accessibility attributes', () => {
    render(<ErrorFallback />);

    // Check for proper ARIA attributes on the SVG icon
    const icon = screen.getByRole('img', { hidden: true });
    expect(icon).toHaveAttribute('aria-hidden', 'true');

    // Check for proper heading structure
    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toBeInTheDocument();
  });
});