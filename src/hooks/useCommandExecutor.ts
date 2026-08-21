import { useCallback, useState } from 'react';
import { NLPResult, Product } from '../types';
import { useCartStore } from '../store/useCartStore';
import { useProductStore } from '../store/useProductStore';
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

      default:
        addToast({ message: `I didn't understand that. Try "Add 2 bottles of water".`, type: 'error' });
    }
  }, [addItem, removeItem, updateQuantity, clearCart, setBudget, navigate, addToast]);

  return { execute, toasts, dismissToast, addToast };
}

