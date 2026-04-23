import { create } from 'zustand';
import type { FilterState } from '@/types';

interface ProductState {
  // Current product detail page
  selectedColor: string | null;
  selectedSize: string | null;

  // Collection page filters
  filters: FilterState;

  // Actions
  setSelectedColor: (color: string) => void;
  setSelectedSize: (size: string) => void;
  resetSelection: () => void;
  setFilters: (filters: Partial<FilterState>) => void;
  clearFilters: () => void;
}

export const useProductStore = create<ProductState>((set) => ({
  selectedColor: null,
  selectedSize: null,
  filters: {
    colors: [],
    sizes: [],
  },

  setSelectedColor: (color) => {
    set({ selectedColor: color });
  },

  setSelectedSize: (size) => {
    set({ selectedSize: size });
  },

  resetSelection: () => {
    set({ selectedColor: null, selectedSize: null });
  },

  setFilters: (newFilters) => {
    set((state) => ({
      filters: { ...state.filters, ...newFilters },
    }));
  },

  clearFilters: () => {
    set({ filters: { colors: [], sizes: [] } });
  },
}));
