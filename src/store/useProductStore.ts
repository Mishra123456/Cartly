import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Product, PurchaseHistory } from '../types';
import { mockHistory, mockProducts } from '../data/mockData';

interface ProductState {
  products: Product[];
  history: PurchaseHistory[];
  searchQuery: string;
  isLoading: boolean;
  error: string | null;
  language: string;
  setLanguage: (lang: string) => void;
  setSearchQuery: (query: string) => void;
  fetchProducts: () => Promise<void>;
  searchProducts: (query: string, priceMax?: number, priceMin?: number, brand?: string) => Product[];
  getRecommendations: () => Array<{ product: Product; reason: string }>;
  getSeasonalProducts: () => Product[];
  getSubstitutes: (productId: string) => Product[];
  addToHistory: (cartItems: any[]) => void;
}

export const useProductStore = create<ProductState>()(
  persist(
    (_set, get) => ({
      products: [],
      history: mockHistory,
      searchQuery: '',
      isLoading: false,
      error: null,
      language: 'en-IN',
      setLanguage: (lang: string) => _set({ language: lang }),
      setSearchQuery: (query: string) => _set({ searchQuery: query }),

      fetchProducts: async () => {
        const currentHistory = get().history;
        if (currentHistory && currentHistory.some(h => h.productId.startsWith('p'))) {
          _set({ history: mockHistory });
        }

        _set({ isLoading: true, error: null });
        try {
          const res = await fetch('https://dummyjson.com/products?limit=100');
          if (!res.ok) throw new Error('Failed to fetch products');
          const data = await res.json();
          
          const fetchedProducts: Product[] = data.products.map((p: any) => ({
            id: p.id.toString(),
            name: p.title,
            brand: p.brand || 'Generic',
            category: p.category,
            price: p.price,
            originalPrice: p.price * 1.2,
            unit: 'item',
            size: '1 pc',
            image: p.thumbnail,
            tags: p.tags || [],
            seasonal: Math.random() > 0.8,
            available: p.stock > 0,
            substitutes: [],
          }));

          // Combine custom catalog (Sensodyne, Amul, Colgate, etc.) with fetched API products
          const combinedProducts = [...mockProducts];
          fetchedProducts.forEach(p => {
            if (!combinedProducts.some(existing => existing.id === p.id)) {
              combinedProducts.push(p);
            }
          });

          _set({ products: combinedProducts, isLoading: false });
        } catch (err: any) {
          _set({ products: mockProducts, error: err.message || 'Error fetching products', isLoading: false });
        }
      },

      searchProducts: (query: string, priceMax?: number, priceMin?: number, brand?: string) => {
        const q = query.toLowerCase();
        let results = get().products;

        if (q) {
          results = results.filter((p) =>
            p.name.toLowerCase().includes(q) ||
            p.brand.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q) ||
            p.tags.some(tag => tag.toLowerCase().includes(q))
          );
        }
        if (priceMax) results = results.filter(p => p.price <= priceMax);
        if (priceMin) results = results.filter(p => p.price >= priceMin);
        if (brand) results = results.filter(p => p.brand.toLowerCase().includes(brand.toLowerCase()));

        return results;
      },

      getRecommendations: () => {
        const { products, history } = get();
        const scored: Array<{ product: Product; score: number; reason: string }> = [];

        products.forEach(p => {
          if (!p.available) return;
          let score = 0;
          let reason = '';

          const hist = history.find(h => h.productId === p.id);
          if (hist) {
            const freqScore = hist.purchaseCount * 2;
            score += freqScore;

            const daysSincePurchase = (Date.now() - hist.lastPurchased) / 86400000;
            if (daysSincePurchase > 7) {
              score += 5;
              reason = "You haven't bought this in a while";
            } else if (daysSincePurchase > 3) {
              score += 2;
              reason = `Bought ${hist.purchaseCount} times`;
            } else {
              score -= 3;
              reason = `Bought ${hist.purchaseCount} times`;
            }
          }

          if (p.seasonal) {
            score += 4;
            if (!reason) reason = 'Popular seasonal item';
          }

          if (score > 0) {
            scored.push({ product: p, score, reason: reason || 'Popular choice' });
          }
        });

        scored.sort((a, b) => b.score - a.score);
        return scored.length > 0 ? scored.slice(0, 8) : products.slice(0, 8).map(p => ({ product: p, score: 0, reason: 'Featured product' }));
      },

      getSeasonalProducts: () => {
        return get().products.filter(p => p.seasonal && p.available);
      },

      getSubstitutes: (productId: string) => {
        const { products } = get();
        const product = products.find(p => p.id === productId);
        if (!product || !product.substitutes.length) return [];
        return product.substitutes
          .map(subId => products.find(p => p.id === subId))
          .filter(Boolean) as Product[];
      },

      addToHistory: (cartItems: any[]) => {
        const { history } = get();
        const updatedHistory = [...history];

        cartItems.forEach(item => {
          const index = updatedHistory.findIndex(h => h.productId === item.productId);
          if (index !== -1) {
            const hist = updatedHistory[index];
            updatedHistory[index] = {
              ...hist,
              purchaseCount: hist.purchaseCount + 1,
              lastPurchased: Date.now(),
              averageQuantity: Math.round((hist.averageQuantity * hist.purchaseCount + item.quantity) / (hist.purchaseCount + 1)),
            };
          } else {
            updatedHistory.push({
              productId: item.productId,
              productName: item.name,
              purchaseCount: 1,
              lastPurchased: Date.now(),
              averageQuantity: item.quantity,
            });
          }
        });

        _set({ history: updatedHistory });
      }
    }),
    {
      name: 'voicecart-products',
      partialize: (state) => ({ history: state.history, language: state.language }),
    }
  )
);
