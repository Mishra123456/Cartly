import { CartItem as CartItemType } from '../types';
import { Minus, Plus, Trash2, Check, Package } from 'lucide-react';
import { useCartStore } from '../store/useCartStore';
import { useProductStore } from '../store/useProductStore';
import { clsx } from 'clsx';

export default function CartItem({ item }: { item: CartItemType }) {
  const updateQuantity = useCartStore(s => s.updateQuantity);
  const removeItem = useCartStore(s => s.removeItem);
  const toggleComplete = useCartStore(s => s.toggleComplete);
  const products = useProductStore(s => s.products);

  const product = products.find(p => p.id === item.productId);
  const unitPrice = product?.price || 0;
  const totalPrice = unitPrice * item.quantity;

  return (
    <div className={clsx(
      "flex items-center py-3.5 px-4 rounded-2xl transition-all duration-300 group border",
      item.completed
        ? "bg-slate-100/60 border-slate-200/50 opacity-60"
        : "glass-card border-slate-200/80 hover:border-primary-400/50 hover:shadow-glass"
    )}>
      {/* Checkbox */}
      <button
        onClick={() => toggleComplete(item.productId)}
        className={clsx(
          "w-6 h-6 rounded-xl border-2 flex-shrink-0 flex items-center justify-center mr-3.5 transition-all duration-300 shadow-sm active:scale-90",
          item.completed
            ? "bg-emerald-500 border-emerald-500 text-white shadow-emerald-500/20"
            : "border-slate-300 hover:border-primary-500 bg-white"
        )}
        aria-label={item.completed ? `Mark ${item.name} as incomplete` : `Mark ${item.name} as complete`}
      >
        {item.completed && <Check size={14} strokeWidth={3.5} className="animate-fade-in" />}
      </button>

      {/* Vector Icon Badge */}
      <div className="w-9 h-9 rounded-xl bg-slate-100/80 flex items-center justify-center text-slate-500 mr-3 flex-shrink-0 border border-slate-200/60">
        <Package size={17} strokeWidth={2} />
      </div>

      {/* Name & Meta */}
      <div className="flex-1 min-w-0 pr-2">
        <div className="flex items-baseline gap-2">
          <p className={clsx(
            "text-sm font-bold truncate transition-colors duration-300",
            item.completed ? "line-through text-neutral-500" : "text-neutral-900"
          )}>
            {item.name}
          </p>
        </div>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-[11px] font-semibold text-neutral-500">
            {item.quantity} {item.unit}{item.quantity > 1 ? 's' : ''}
          </span>
          <span className="text-neutral-300 text-xs">•</span>
          <span className="text-[11px] font-bold text-primary-700 font-display">
            ₹{totalPrice > 0 ? totalPrice : unitPrice * item.quantity}
          </span>
          {unitPrice > 0 && item.quantity > 1 && (
            <span className="text-[10px] text-neutral-400">
              (₹{unitPrice} ea)
            </span>
          )}
        </div>
      </div>

      {/* Quantity Stepper */}
      {!item.completed && (
        <div className="flex items-center bg-white/90 rounded-xl border border-slate-200/80 shadow-sm ml-auto mr-2">
          <button
            onClick={() => updateQuantity(item.productId, item.quantity - 1)}
            className="w-7 h-7 flex items-center justify-center text-neutral-600 hover:text-neutral-900 transition-colors disabled:opacity-30 active:scale-90"
            disabled={item.quantity <= 1}
            aria-label="Decrease quantity"
          >
            <Minus size={13} strokeWidth={2.5} />
          </button>
          <span className="w-6 text-center text-xs font-bold font-display text-neutral-900">
            {item.quantity}
          </span>
          <button
            onClick={() => updateQuantity(item.productId, item.quantity + 1)}
            className="w-7 h-7 flex items-center justify-center text-neutral-600 hover:text-neutral-900 transition-colors active:scale-90"
            aria-label="Increase quantity"
          >
            <Plus size={13} strokeWidth={2.5} />
          </button>
        </div>
      )}

      {/* Delete Button */}
      <button
        onClick={() => removeItem(item.productId)}
        className="p-2 text-neutral-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all active:scale-90"
        aria-label={`Remove ${item.name} from list`}
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
}
