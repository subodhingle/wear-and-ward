import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { CartItem, Product } from '@/types';

interface CartState {
  items: CartItem[];

  // Computed values (derived from items on every mutation)
  itemCount: number;
  subtotal: number;
  total: number;

  // Actions
  addItem: (product: Product, variant: { color: string; size: string }) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;

  // Helpers
  getItem: (productId: string, color: string, size: string) => CartItem | undefined;
  hasItem: (productId: string, color: string, size: string) => boolean;
}

// ---------------------------------------------------------------------------
// Pure helpers — compute derived values from an items array
// ---------------------------------------------------------------------------
function computeItemCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

function computeSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.subtotal, 0);
}

function computeTotal(items: CartItem[]): number {
  const subtotal = computeSubtotal(items);
  const shipping = subtotal > 0 ? 100 : 0; // ₹100 flat shipping
  return subtotal + shipping;
}

function computedFields(items: CartItem[]) {
  return {
    itemCount: computeItemCount(items),
    subtotal: computeSubtotal(items),
    total: computeTotal(items),
  };
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------
export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      itemCount: 0,
      subtotal: 0,
      total: 0,

      addItem: (product, variant) => {
        const existingItem = get().getItem(product.id, variant.color, variant.size);

        if (existingItem) {
          // Increment quantity of existing item
          const updatedItems = get().items.map((item) =>
            item.id === existingItem.id
              ? {
                  ...item,
                  quantity: item.quantity + 1,
                  subtotal: item.price * (item.quantity + 1),
                }
              : item
          );
          set({ items: updatedItems, ...computedFields(updatedItems) });
        } else {
          // Add new item
          const newItem: CartItem = {
            id: `${product.id}-${variant.color}-${variant.size}`,
            productId: product.id,
            variantSku: `${product.id}-${variant.color}-${variant.size}`,
            name: product.name,
            image: product.images[0].url,
            color: variant.color,
            size: variant.size,
            price: product.price,
            quantity: 1,
            subtotal: product.price,
          };

          const updatedItems = [...get().items, newItem];
          set({ items: updatedItems, ...computedFields(updatedItems) });
        }
      },

      removeItem: (itemId) => {
        const updatedItems = get().items.filter((item) => item.id !== itemId);
        set({ items: updatedItems, ...computedFields(updatedItems) });
      },

      updateQuantity: (itemId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(itemId);
          return;
        }

        const updatedItems = get().items.map((item) =>
          item.id === itemId
            ? { ...item, quantity, subtotal: item.price * quantity }
            : item
        );
        set({ items: updatedItems, ...computedFields(updatedItems) });
      },

      clearCart: () => {
        set({ items: [], itemCount: 0, subtotal: 0, total: 0 });
      },

      getItem: (productId, color, size) => {
        const itemId = `${productId}-${color}-${size}`;
        return get().items.find((item) => item.id === itemId);
      },

      hasItem: (productId, color, size) => {
        return get().getItem(productId, color, size) !== undefined;
      },
    }),
    {
      name: 'wear-ward-cart',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }), // Only persist items
    }
  )
);
