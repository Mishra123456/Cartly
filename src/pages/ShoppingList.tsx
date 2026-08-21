import { useCartStore } from '../store/useCartStore';
import { useProductStore } from '../store/useProductStore';
import CartItem from '../components/CartItem';
import { Category } from '../types';
import { ShoppingBag, Trash2, Mic, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function ShoppingList() {
  const { items, clearCart, budget } = useCartStore();
  const addToHistory = useProductStore(s => s.addToHistory);
  const products = useProductStore(s => s.products);
  const navigate = useNavigate();

  const groupedItems = items.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {} as Record<Category, typeof items>);

  const hasItems = items.length > 0;
  const completed = items.filter(i => i.completed).length;
  const categories = Object.keys(groupedItems) as Category[];
  const allDone = hasItems && completed === items.length;

  const cartTotal = items.reduce((sum, item) => {
    const product = products.find(p => p.id === item.productId);
    return sum + (product?.price || 0) * item.quantity;
  }, 0);

  const handleCheckout = () => {
    addToHistory(items);
    clearCart();
    navigate('/history');
  };

  return (
    <div className="animate-fade-in relative z-10">
      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight drop-shadow-sm text-gradient pb-1">List</h1>
          {hasItems && (
            <p className="text-sm text-neutral-500 mt-1 font-medium">
              {completed} of {items.length} completed
            </p>
          )}
        </div>
        <div className="flex gap-2.5">
          {items.length > 0 && (
            <button
              onClick={handleCheckout}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-white bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl hover:scale-105 transition-all shadow-md shadow-emerald-500/20 active:scale-95 animate-fade-in"
            >
              <CheckCircle2 size={14} /> Checkout List ({items.length})
            </button>
          )}
          {hasItems && (
            <button
              onClick={() => { if (window.confirm('Clear your entire list?')) clearCart(); }}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-neutral-600 glass-panel rounded-xl hover:text-red-600 hover:border-red-200 transition-all shadow-sm active:scale-95"
            >
              <Trash2 size={14} /> Clear All
            </button>
          )}
        </div>
      </div>

      {/* Budget Tracker */}
      {budget !== null && (
        <div className="mb-6 animate-slide-up">
          <div className="flex justify-between items-end mb-2">
            <div>
              <h3 className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Budget Limit</h3>
              <div className="flex items-baseline gap-1 mt-1">
                <span className={`text-xl font-extrabold ${cartTotal > budget ? 'text-red-500' : 'text-neutral-800'}`}>₹{cartTotal}</span>
                <span className="text-sm font-bold text-neutral-400">/ ₹{budget}</span>
              </div>
            </div>
            <span className={`text-xs font-bold px-2 py-1 rounded-lg ${cartTotal > budget ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'}`}>
              {cartTotal > budget ? 'Over Budget' : 'On Track'}
            </span>
          </div>
          <div className="w-full h-3 bg-neutral-200/50 rounded-full overflow-hidden shadow-inner">
            <div
              className={`h-full rounded-full transition-all duration-700 ease-out shadow-sm ${cartTotal > budget ? 'bg-red-500' : 'bg-gradient-to-r from-emerald-400 to-teal-400'}`}
              style={{ width: `${Math.min((cartTotal / budget) * 100, 100)}%` }}
            />
          </div>
        </div>
      )}

      {/* Progress */}
      {hasItems && (
        <div className="w-full h-2.5 glass-panel rounded-full mb-10 overflow-hidden shadow-inner p-0.5">
          <div
            className="h-full bg-gradient-to-r from-primary-400 to-accent-400 rounded-full transition-all duration-700 ease-out shadow-sm"
            style={{ width: `${(completed / items.length) * 100}%` }}
          />
        </div>
      )}

      {allDone && (
        <div className="text-center py-10 mb-8 glass-panel border-emerald-200/50 rounded-[2rem] animate-slide-up bg-white/60">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-500 flex items-center justify-center mx-auto mb-4 shadow-sm">
            <CheckCircle2 size={32} />
          </div>
          <h3 className="text-xl font-bold text-neutral-800 mb-1">All done!</h3>
          <p className="text-sm font-medium text-neutral-500">You've checked off everything.</p>
        </div>
      )}

      {!hasItems ? (
        <div className="flex flex-col items-center justify-center py-24 px-4 text-center glass-panel rounded-[2.5rem] shadow-glass mt-10">
          <div className="w-24 h-24 bg-white/50 shadow-inner rounded-3xl flex items-center justify-center mb-6">
            <ShoppingBag size={40} className="text-primary-300" />
          </div>
          <h3 className="text-xl font-bold text-neutral-900 mb-2">Your list is empty</h3>
          <p className="text-sm font-medium text-neutral-500 max-w-xs mb-8">Tell me what you need, or browse the catalog.</p>
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 px-8 py-4 bg-neutral-900 text-white text-sm font-bold rounded-2xl hover:scale-105 transition-transform shadow-[0_10px_20px_-10px_rgba(0,0,0,0.5)] active:scale-95"
          >
            <Mic size={18} /> Start speaking
          </button>
        </div>
      ) : (
        <div className="space-y-10">
          {categories.map((category, idx) => (
            <div key={category} className="animate-slide-up" style={{ animationDelay: `${idx * 0.15}s` }}>
              <h3 className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest mb-3 ml-2 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary-400 shadow-sm"></span>
                {category}
              </h3>
              <div className="space-y-2.5">
                {groupedItems[category].map((item, itemIdx) => (
                  <div key={item.id} className="animate-slide-up" style={{ animationDelay: `${(idx * 0.15) + (itemIdx * 0.05)}s`, animationFillMode: 'both' }}>
                    <CartItem item={item} />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
