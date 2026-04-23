// Google Analytics gtag global type declaration
// Allows safe access to window.gtag in ErrorBoundary and analytics utilities

interface Window {
  gtag?: (
    command: 'event' | 'config' | 'set' | 'js',
    targetId: string,
    params?: Record<string, unknown>
  ) => void;
}
