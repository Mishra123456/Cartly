import { CartItem as CartItemType } from '../types';
import { Minus, Plus, Trash2, Check } from 'lucide-react';
import { useCartStore } from '../store/useCartStore';
import { clsx } from 'clsx';

export default function CartItem({ item }: { item: CartItemType }) {
  const updateQuantity = useCartStore(s => s.updateQuantity);
  const removeItem = useCartStore(s => s.removeItem);
  const toggleComplete = useCartStore(s => s.toggleComplete);

  return (
    <div className={clsx(
      "flex items-center py-3.5 px-4 glass-panel rounded-2xl transition-all duration-300 group hover:shadow-glass hover:scale-[1.01]",
      item.completed ? "opacity-60 grayscale-[0.5]" : "opacity-100"
    )}>
      {/* Checkbox */}
      <button
        onClick={() => toggleComplete(item.productId)}
        className={clsx(
          "w-6 h-6 rounded-full border-2 flex-shrink-0 flex items-center justify-center mr-3.5 transition-all duration-300 shadow-sm",
          item.completed
            ? "bg-primary-500 border-primary-500 text-white shadow-md shadow-primary-500/20"
            : "border-neutral-300/50 hover:border-primary-400 bg-white/40"
        )}
      >
        {item.completed && <Check size={14} strokeWidth={3.5} />}
      </button>

      {/* Name & meta */}
      <div className="flex-1 min-w-0">
        <p className={clsx(
          "text-sm font-semibold truncate transition-colors duration-300",
          item.completed ? "line-through text-neutral-500" : "text-neutral-900"
        )}>
          {item.name}
        </p>
        <p className="text-[10px] text-neutral-500 font-medium truncate mt-0.5 tracking-wide">
          {item.quantity} {item.unit}{item.quantity > 1 ? 's' : ''} · {item.category}
        </p>
      </div>

      {/* Quantity stepper */}
      {!item.completed && (
        <div className="flex items-center bg-white/40 backdrop-blur-md rounded-xl border border-white/40 shadow-sm ml-3">
          <button
            onClick={() => updateQuantity(item.productId, item.quantity - 1)}
            className="px-2 py-1.5 text-neutral-500 hover:text-neutral-900 transition-colors disabled:opacity-30 active:scale-95"
            disabled={item.quantity <= 1}
          >
            <Minus size={14} strokeWidth={2.5} />
          </button>
          <span className="w-6 text-center text-xs font-bold text-neutral-900">{item.quantity}</span>
          <button
            onClick={() => updateQuantity(item.productId, item.quantity + 1)}
            className="px-2 py-1.5 text-neutral-500 hover:text-neutral-900 transition-colors active:scale-95"
          >
            <Plus size={14} strokeWidth={2.5} />
          </button>
        </div>
      )}

      {/* Delete */}
      <button
        onClick={() => removeItem(item.productId)}
        className="ml-3 p-2 text-neutral-400/70 hover:text-red-500 hover:bg-red-50/50 rounded-full transition-all active:scale-90"
        aria-label={`Remove ${item.name}`}
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
}
