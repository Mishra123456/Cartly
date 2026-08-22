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
          const liveProducts: Product[] = [];

          const fetchDummyJSON = async () => {
            const djRes = await fetch('https://dummyjson.com/products/category/groceries');
            if (!djRes.ok) throw new Error('DummyJSON error');
            const djData = await djRes.json();
            return djData.products.map((p: any) => {
              let category: string = 'Produce';
              const titleLower = p.title.toLowerCase();
              if (titleLower.includes('milk') || titleLower.includes('cheese') || titleLower.includes('butter') || titleLower.includes('egg')) {
                category = 'Dairy';
              } else if (titleLower.includes('juice') || titleLower.includes('water') || titleLower.includes('tea') || titleLower.includes('coffee')) {
                category = 'Beverages';
              } else if (titleLower.includes('bread') || titleLower.includes('cake') || titleLower.includes('cookie')) {
                category = 'Bakery';
              } else if (titleLower.includes('oil') || titleLower.includes('rice') || titleLower.includes('flour') || titleLower.includes('sugar') || titleLower.includes('salt') || titleLower.includes('honey')) {
                category = 'Pantry';
              } else if (titleLower.includes('fruit') || titleLower.includes('apple') || titleLower.includes('banana') || titleLower.includes('grape') || titleLower.includes('vegetable') || titleLower.includes('tomato')) {
                category = 'Produce';
              } else if (titleLower.includes('snack') || titleLower.includes('chips') || titleLower.includes('chocolate')) {
                category = 'Snacks';
              }

              let unit = 'item';
              if (category === 'Produce' || titleLower.includes('rice') || titleLower.includes('flour')) unit = 'kg';
              else if (category === 'Dairy' || category === 'Beverages') unit = titleLower.includes('milk') ? 'packet' : 'bottle';
              else if (titleLower.includes('egg')) unit = 'dozen';

              const tags = [
                ...(p.tags || []),
                ...p.title.toLowerCase().split(' '),
                category.toLowerCase(),
              ];
              if (titleLower.includes('apple')) tags.push('seb', 'apples', 'fruit');
              if (titleLower.includes('grape')) tags.push('angur', 'angoor', 'grapes', 'fruit');
              if (titleLower.includes('milk')) tags.push('doodh', 'dudh', 'dairy');
              if (titleLower.includes('egg')) tags.push('anda', 'ande');
              if (titleLower.includes('banana')) tags.push('kela', 'kele');
              if (titleLower.includes('mango')) tags.push('aam');
              if (titleLower.includes('potato')) tags.push('aloo', 'alu');
              if (titleLower.includes('tomato')) tags.push('tamatar');
              if (titleLower.includes('onion')) tags.push('pyaz', 'pyaaz');

              return {
                id: `dj-${p.id}`,
                name: p.title,
                brand: p.brand || 'Fresh Mart',
                category,
                price: Math.round(p.price * 8.5) || 75, // Reasonable INR conversion
                originalPrice: Math.round(p.price * 10.5) || 95,
                unit,
                size: p.weight ? `${p.weight}g` : unit === 'kg' ? '1 kg' : '1 pc',
                image: p.thumbnail || (p.images && p.images[0]) || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&h=400&fit=crop',
                tags: [...new Set(tags)],
                seasonal: Math.random() > 0.8,
                available: p.stock > 0,
                substitutes: [],
              };
            });
          };

          const fetchOpenFoodFacts = async () => {
            const offRes = await fetch('https://world.openfoodfacts.org/api/v2/search?countries_tags_en=india&page_size=40&fields=code,product_name,brands,categories_tags,image_front_url,quantity');
            if (!offRes.ok) throw new Error('OFF error');
            const offData = await offRes.json();
            const products: Product[] = [];
            if (offData.products && Array.isArray(offData.products)) {
              offData.products.forEach((p: any, idx: number) => {
                if (!p.product_name || !p.image_front_url) return;

                const pName = p.product_name.trim();
                const pNameLower = pName.toLowerCase();
                let category = 'Pantry';

                if (pNameLower.includes('milk') || pNameLower.includes('paneer') || pNameLower.includes('cheese') || pNameLower.includes('butter') || pNameLower.includes('dahi') || pNameLower.includes('yogurt') || pNameLower.includes('ghee')) {
                  category = 'Dairy';
                } else if (pNameLower.includes('tea') || pNameLower.includes('chai') || pNameLower.includes('coffee') || pNameLower.includes('juice') || pNameLower.includes('water') || pNameLower.includes('drink')) {
                  category = 'Beverages';
                } else if (pNameLower.includes('biscuit') || pNameLower.includes('bread') || pNameLower.includes('toast') || pNameLower.includes('cake') || pNameLower.includes('rusk')) {
                  category = 'Bakery';
                } else if (pNameLower.includes('snack') || pNameLower.includes('namkeen') || pNameLower.includes('chips') || pNameLower.includes('bhujia') || pNameLower.includes('chocolate')) {
                  category = 'Snacks';
                } else if (pNameLower.includes('rice') || pNameLower.includes('atta') || pNameLower.includes('flour') || pNameLower.includes('oil') || pNameLower.includes('masala') || pNameLower.includes('dal') || pNameLower.includes('sugar') || pNameLower.includes('salt')) {
                  category = 'Pantry';
                } else if (pNameLower.includes('apple') || pNameLower.includes('banana') || pNameLower.includes('grape') || pNameLower.includes('fruit') || pNameLower.includes('potato') || pNameLower.includes('tomato')) {
                  category = 'Produce';
                }

                let unit = 'pack';
                if (category === 'Produce' || pNameLower.includes('rice') || pNameLower.includes('atta')) unit = 'kg';
                else if (category === 'Dairy' || category === 'Beverages') unit = pNameLower.includes('milk') ? 'packet' : 'bottle';

                // Tags for voice matching
                const tags = [
                  ...pNameLower.split(' '),
                  (p.brands || '').toLowerCase(),
                  category.toLowerCase(),
                ];
                if (pNameLower.includes('milk')) tags.push('doodh', 'dudh', 'dairy');
                if (pNameLower.includes('ghee')) tags.push('ghee', 'dairy');
                if (pNameLower.includes('paneer')) tags.push('paneer', 'cheese');
                if (pNameLower.includes('dahi') || pNameLower.includes('curd')) tags.push('dahi', 'yogurt');
                if (pNameLower.includes('tea') || pNameLower.includes('chai')) tags.push('chai', 'tea');
                if (pNameLower.includes('rice')) tags.push('chawal', 'basmati');
                if (pNameLower.includes('atta') || pNameLower.includes('flour')) tags.push('atta', 'aata', 'wheat');
                if (pNameLower.includes('oil')) tags.push('tel', 'cooking oil');

                // Reasonable price generator for live items
                const basePrice = category === 'Pantry' ? 140 : category === 'Dairy' ? 65 : category === 'Beverages' ? 95 : 45;
                const price = basePrice + ((p.code ? parseInt(p.code.slice(-2)) || idx : idx) % 50);

                products.push({
                  id: `off-${p.code || idx}`,
                  name: pName,
                  brand: p.brands ? p.brands.split(',')[0].trim() : 'Kitchen Essentials',
                  category,
                  price,
                  originalPrice: Math.round(price * 1.15),
                  unit,
                  size: p.quantity || (unit === 'kg' ? '1 kg' : '1 pc'),
                  image: p.image_front_url,
                  tags: [...new Set(tags)],
                  seasonal: false,
                  available: true,
                  substitutes: [],
                });
              });
            }
            return products;
          };

          // Run both fetches concurrently to cut loading time in half!
          const results = await Promise.allSettled([fetchDummyJSON(), fetchOpenFoodFacts()]);
          
          if (results[0].status === 'fulfilled') liveProducts.push(...results[0].value);
          else console.warn('Failed to fetch DummyJSON groceries:', results[0].reason);

          if (results[1].status === 'fulfilled') liveProducts.push(...results[1].value);
          else console.warn('Failed to fetch Open Food Facts:', results[1].reason);

          // Put Live Products FIRST so real-world live API items appear right at the top
          const combined = [...liveProducts];
          mockProducts.forEach(mp => {
            if (!combined.some(existing => existing.name.toLowerCase() === mp.name.toLowerCase())) {
              combined.push(mp);
            }
          });

          // Generate mutual substitute links between products of the same category
          combined.forEach(p => {
            if (!p.substitutes || p.substitutes.length === 0) {
              const sameCat = combined.filter(o => o.id !== p.id && o.category === p.category && o.available);
              p.substitutes = sameCat.slice(0, 2).map(s => s.id);
            }
          });

          _set({ products: combined, isLoading: false, error: null });
        } catch (err: any) {
          _set({ products: mockProducts, error: err.message || 'Error loading live products', isLoading: false });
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
