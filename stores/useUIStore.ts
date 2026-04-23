import { create } from 'zustand';

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
  duration?: number; // ms, defaults to 3000
}

interface UIState {
  // Modal states
  isQuickViewOpen: boolean;
  quickViewProductId: string | null;
  isMobileMenuOpen: boolean;

  // Loading states
  isPageLoading: boolean;
  is3DLoading: boolean;
  isCheckoutProcessing: boolean;

  // Toast notifications
  toasts: Toast[];

  // Actions
  openQuickView: (productId: string) => void;
  closeQuickView: () => void;
  toggleMobileMenu: () => void;
  setPageLoading: (loading: boolean) => void;
  set3DLoading: (loading: boolean) => void;
  setCheckoutProcessing: (processing: boolean) => void;
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
}

export const useUIStore = create<UIState>((set, get) => ({
  isQuickViewOpen: false,
  quickViewProductId: null,
  isMobileMenuOpen: false,
  isPageLoading: false,
  is3DLoading: false,
  isCheckoutProcessing: false,
  toasts: [],

  openQuickView: (productId) => {
    set({ isQuickViewOpen: true, quickViewProductId: productId });
  },

  closeQuickView: () => {
    set({ isQuickViewOpen: false, quickViewProductId: null });
  },

  toggleMobileMenu: () => {
    set((state) => ({ isMobileMenuOpen: !state.isMobileMenuOpen }));
  },

  setPageLoading: (loading) => {
    set({ isPageLoading: loading });
  },

  set3DLoading: (loading) => {
    set({ is3DLoading: loading });
  },

  setCheckoutProcessing: (processing) => {
    set({ isCheckoutProcessing: processing });
  },

  addToast: (toast) => {
    const id = Math.random().toString(36).substr(2, 9);
    const newToast: Toast = { ...toast, id };
    set((state) => ({ toasts: [...state.toasts, newToast] }));

    // Auto-remove after duration
    const duration = toast.duration ?? 3000;
    setTimeout(() => {
      get().removeToast(id);
    }, duration);
  },

  removeToast: (id) => {
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
  },
}));
