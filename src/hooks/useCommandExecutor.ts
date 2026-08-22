import { useCallback, useState } from 'react';
import { NLPResult, Product } from '../types';
import { useCartStore } from '../store/useCartStore';
import { useProductStore } from '../store/useProductStore';
import { resolveIngredientsForDish } from '../utils/recipeResolver';
import { useNavigate } from 'react-router-dom';

export type ToastType = 'success' | 'error' | 'info' | 'substitutes';

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
  substitutes?: Product[];
}

export function useCommandExecutor() {
  const addItem = useCartStore(s => s.addItem);
  const removeItem = useCartStore(s => s.removeItem);
  const updateQuantity = useCartStore(s => s.updateQuantity);
  const clearCart = useCartStore(s => s.clearCart);
  const setBudget = useCartStore(s => s.setBudget);
  const navigate = useNavigate();

  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((toast: Omit<Toast, 'id'>) => {
    const id = Math.random().toString(36).slice(2);
    setToasts(prev => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 5000);

    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(toast.message.replace(/→/g, 'to'));
      window.speechSynthesis.speak(utterance);
    }
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const execute = useCallback((result: NLPResult) => {
    const products = useProductStore.getState().products;
    const getSubstitutes = useProductStore.getState().getSubstitutes;
    const { items: cartItems, budget } = useCartStore.getState();

    const product = result.product ? products.find(p => p.id === result.product) : null;

    switch (result.intent) {
      case 'ADD_ITEM': {
        // Multi-item handling (e.g. "10 kilo seb 10 kilo angur" or "2 milk and 1 bread")
        if (result.items && result.items.length > 0) {
          const itemsToAdd: Array<{ product: Product; qty: number; unitStr: string }> = [];
          let additionalCost = 0;

          for (const item of result.items) {
            const p = products.find(prod => prod.id === item.product);
            if (p) {
              const qty = item.quantity || 1;
              itemsToAdd.push({ product: p, qty, unitStr: `${qty} ${item.unit || p.unit}${qty > 1 ? 's' : ''} ${p.name}` });
              additionalCost += p.price * qty;
            }
          }

          if (itemsToAdd.length === 0) {
            addToast({ message: `I couldn't find matching products. Try saying the names clearly.`, type: 'error' });
            return;
          }

          if (budget !== null) {
            const currentTotal = cartItems.reduce((sum, item) => sum + (products.find(p => p.id === item.productId)?.price || 0) * item.quantity, 0);
            const newTotal = currentTotal + additionalCost;
            if (newTotal > budget) {
              const over = newTotal - budget;
              addToast({ message: `Warning: Adding these items puts you ₹${over} over your budget of ₹${budget}.`, type: 'error' });
              return;
            }
          }

          itemsToAdd.forEach(({ product: p, qty }) => {
            addItem(p, qty);
          });

          const summaryList = itemsToAdd.map(i => i.unitStr).join(' & ');
          addToast({
            message: `Added ${summaryList}`,
            type: 'success',
          });
          break;
        }

        // Single item fallback
        if (!product) {
          addToast({ message: `I couldn't find that product. Try saying the product name clearly.`, type: 'error' });
          return;
        }
        const qty = result.quantity || 1;

        if (budget !== null) {
          const currentTotal = cartItems.reduce((sum, item) => sum + (products.find(p => p.id === item.productId)?.price || 0) * item.quantity, 0);
          const newTotal = currentTotal + (product.price * qty);
          if (newTotal > budget) {
            const over = newTotal - budget;
            addToast({ message: `Warning: Adding ${product.name} puts you ₹${over} over your budget of ₹${budget}.`, type: 'error' });
            return;
          }
        }

        addItem(product, qty);
        addToast({
          message: `Added ${qty} ${product.unit}${qty > 1 ? 's' : ''} of ${product.name}`,
          type: 'success',
        });
        break;
      }

      case 'REMOVE_ITEM': {
        if (result.items && result.items.length > 1) {
          result.items.forEach(item => {
            removeItem(item.product);
          });
          addToast({ message: `Removed ${result.items.map(i => i.name).join(' & ')} from your list`, type: 'success' });
          break;
        }

        if (!product) {
          addToast({ message: `I couldn't identify what to remove. Try being more specific.`, type: 'error' });
          return;
        }
        removeItem(product.id);
        addToast({ message: `Removed ${product.name} from your list`, type: 'success' });
        break;
      }

      case 'UPDATE_QUANTITY': {
        if (!product || !result.quantity) {
          addToast({ message: `Specify product and quantity. E.g. "Change milk to 3".`, type: 'error' });
          return;
        }
        updateQuantity(product.id, result.quantity);
        addToast({ message: `Updated ${product.name} → ${result.quantity}`, type: 'success' });
        break;
      }

      case 'SEARCH_PRODUCT':
      case 'FILTER_PRODUCTS': {
        navigate('/discover');
        addToast({ message: 'Showing search results…', type: 'info' });
        break;
      }

      case 'GET_SUBSTITUTES': {
        if (!product) {
          addToast({ message: `Specify which product. E.g. "Alternatives to milk".`, type: 'error' });
          return;
        }
        const subs = getSubstitutes(product.id);
        if (subs.length === 0) {
          addToast({ message: `No alternatives found for ${product.name}.`, type: 'error' });
        } else {
          addToast({
            message: `Alternatives to ${product.name}:`,
            type: 'substitutes',
            substitutes: subs,
          });
        }
        break;
      }

      case 'SHOW_LIST': {
        navigate('/list');
        break;
      }

      case 'CLEAR_LIST': {
        clearCart();
        addToast({ message: 'Shopping list cleared.', type: 'success' });
        break;
      }

      case 'SET_BUDGET': {
        if (result.budgetAmount === undefined) {
          addToast({ message: `Please specify a budget amount. E.g. "Set budget to 500".`, type: 'error' });
          return;
        }
        setBudget(result.budgetAmount);
        addToast({ message: `Budget set to ₹${result.budgetAmount}`, type: 'success' });
        break;
      }

      case 'OPTIMIZE_CART': {
        const optimizeCart = useCartStore.getState().optimizeCart;
        const { swaps, totalSaved } = optimizeCart();
        if (swaps.length === 0) {
          addToast({ message: 'Your cart is already optimized at the best prices.', type: 'info' });
        } else {
          const swapList = swaps.map(s => `${s.from} → ${s.to}`).join(', ');
          addToast({ message: `Cart optimized! Swapped: ${swapList}. You save ₹${totalSaved.toFixed(0)}.`, type: 'success' });
          navigate('/list');
        }
        break;
      }

      case 'COOK_RECIPE': {
        const dishName = result.recipeName || 'Pancakes';
        const resolvedIngredients = resolveIngredientsForDish(dishName, products);

        if (resolvedIngredients.length === 0) {
          addToast({ message: `Could not load ingredients for ${dishName}.`, type: 'error' });
          return;
        }

        const addedNames: string[] = [];
        for (const ing of resolvedIngredients) {
          addItem(ing.product, ing.quantity);
          addedNames.push(ing.product.name);
        }

        // Capitalize dish name for display
        const formattedDish = dishName.charAt(0).toUpperCase() + dishName.slice(1);
        addToast({
          message: `Recipe for ${formattedDish}: Added ${addedNames.join(', ')} to your list.`,
          type: 'success',
        });

        // Navigate to the list page so user sees the newly added ingredients right away!
        navigate('/list');
        break;
      }

      default:
        addToast({ message: `I didn't understand that. Try "Add 2 bottles of water".`, type: 'error' });
    }
  }, [addItem, removeItem, updateQuantity, clearCart, setBudget, navigate, addToast]);

  return { execute, toasts, dismissToast, addToast };
}

