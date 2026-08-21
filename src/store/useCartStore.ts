import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CartItem, Product } from '../types';

interface CartState {
  items: CartItem[];
  budget: number | null;
  setBudget: (budget: number | null) => void;
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  toggleComplete: (productId: string) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      budget: null,
      setBudget: (budget) => set({ budget }),
      addItem: (product, quantity = 1) => set((state) => {
        const existingItem = state.items.find((item) => item.productId === product.id);
        if (existingItem) {
          return {
            items: state.items.map((item) =>
              item.productId === product.id
                ? { ...item, quantity: item.quantity + quantity }
                : item
            ),
          };
        }
        const newItem: CartItem = {
          id: Math.random().toString(36).substring(7),
          productId: product.id,
          name: product.name,
          quantity,
          unit: product.unit,
          category: product.category,
          completed: false,
          addedAt: Date.now(),
        };
        return { items: [...state.items, newItem] };
      }),
      removeItem: (productId) => set((state) => ({
        items: state.items.filter((item) => item.productId !== productId),
      })),
      updateQuantity: (productId, quantity) => set((state) => ({
        items: state.items.map((item) =>
          item.productId === productId ? { ...item, quantity: Math.max(1, quantity) } : item
        ),
      })),
      toggleComplete: (productId) => set((state) => ({
        items: state.items.map((item) =>
          item.productId === productId ? { ...item, completed: !item.completed } : item
        ),
      })),
      clearCart: () => set({ items: [] }),
    }),
    {
      name: 'cartly-storage',
    }
  )
);
