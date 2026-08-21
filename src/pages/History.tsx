import { useProductStore } from '../store/useProductStore';
import { useCartStore } from '../store/useCartStore';
import { Clock, TrendingUp, Plus, RotateCcw } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export default function History() {
  const { history, products } = useProductStore();
  const addItem = useCartStore(s => s.addItem);

  const sortedHistory = [...history].sort((a, b) => b.lastPurchased - a.lastPurchased);
  const frequentItems = [...history].sort((a, b) => b.purchaseCount - a.purchaseCount).slice(0, 5);

  if (history.length === 0) {
    return (
      <div className="animate-fade-in relative z-10">
        <h1 className="text-4xl font-extrabold tracking-tight drop-shadow-sm mb-10 text-gradient pb-1">History</h1>
        <div className="text-center py-24 glass-panel rounded-[2.5rem] shadow-glass mt-10">
          <div className="w-20 h-20 bg-white/50 shadow-inner rounded-3xl flex items-center justify-center mb-6 mx-auto">
            <Clock size={32} className="text-primary-300" />
          </div>
          <h3 className="text-xl font-bold text-neutral-900 mb-2">No history yet</h3>
          <p className="text-sm font-medium text-neutral-500 max-w-xs mx-auto">Make some purchases and we'll track them here.</p>
        </div>
      </div>
    );
  }

  const totalItemsPurchased = history.reduce((sum, item) => sum + item.purchaseCount, 0);
  const totalUniqueItems = history.length;

  // Group by category to find favorite and chart breakdown
  const categoryCounts = history.reduce((acc, item) => {
    const p = products.find(prod => prod.id === item.productId);
    const cat = p ? p.category : 'Other';
    acc[cat] = (acc[cat] || 0) + item.purchaseCount;
    return acc;
  }, {} as Record<string, number>);

  const categoryEntries = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1]);
  const favoriteCategory = categoryEntries[0]?.[0] || 'None';
  const maxCount = Math.max(...Object.values(categoryCounts), 1);

  return (
    <div className="animate-fade-in space-y-12 relative z-10">
      <div>
        <h1 className="text-4xl font-extrabold tracking-tight drop-shadow-sm text-gradient pb-1">History</h1>
        <p className="text-sm font-medium text-neutral-500 mt-1">Your buying habits and past purchases</p>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-3 gap-3 md:gap-4 animate-slide-up">
        <div className="glass-panel p-4 rounded-2xl flex flex-col items-center justify-center text-center hover:scale-[1.02] transition-transform duration-300">
          <span className="text-neutral-500 text-[10px] font-bold uppercase tracking-wider mb-1">Total Items</span>
          <span className="text-2xl font-extrabold text-neutral-800 text-gradient">{totalItemsPurchased}</span>
        </div>
        <div className="glass-panel p-4 rounded-2xl flex flex-col items-center justify-center text-center hover:scale-[1.02] transition-transform duration-300">
          <span className="text-neutral-500 text-[10px] font-bold uppercase tracking-wider mb-1">Unique Items</span>
          <span className="text-2xl font-extrabold text-neutral-800 text-gradient">{totalUniqueItems}</span>
        </div>
        <div className="glass-panel p-4 rounded-2xl flex flex-col items-center justify-center text-center hover:scale-[1.02] transition-transform duration-300">
          <span className="text-neutral-500 text-[10px] font-bold uppercase tracking-wider mb-1">Top Category</span>
          <span className="text-xs font-extrabold text-neutral-800 truncate max-w-full capitalize px-1 text-gradient">{favoriteCategory}</span>
        </div>
      </div>

      {/* Category Breakdown Chart */}
      <section className="animate-slide-up" style={{ animationDelay: '0.05s' }}>
        <div className="flex items-center gap-2 mb-5">
          <h2 className="text-lg font-bold text-neutral-800 tracking-tight">Spending Breakdown</h2>
        </div>
        <div className="glass-panel p-6 rounded-3xl space-y-4 hover:shadow-glass hover:bg-white/60 transition-all duration-300">
          {categoryEntries.slice(0, 4).map(([cat, count]) => {
            const percentage = (count / maxCount) * 100;
            return (
              <div key={cat} className="space-y-1.5">
                <div className="flex justify-between text-xs font-bold text-neutral-700">
                  <span className="capitalize tracking-wide">{cat}</span>
                  <span className="text-neutral-500">{count} item{count > 1 ? 's' : ''}</span>
                </div>
                <div className="h-2 w-full bg-white/30 backdrop-blur-sm rounded-full overflow-hidden border border-white/20 p-0.5">
                  <div
                    className="h-full bg-gradient-to-r from-primary-400 to-accent-400 rounded-full transition-all duration-1000 ease-out shadow-sm"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Frequently Bought */}
      <section className="animate-slide-up">
        <div className="flex items-center gap-2 mb-5">
          <TrendingUp size={20} className="text-accent-500" strokeWidth={2.5} />
          <h2 className="text-lg font-bold text-neutral-800 tracking-tight">Frequently Bought</h2>
        </div>
        <div className="glass-panel rounded-3xl shadow-sm overflow-hidden flex flex-col gap-[1px] bg-white/20">
          {frequentItems.map((item) => {
            const product = products.find(p => p.id === item.productId);
            return (
              <div key={item.productId} className="px-5 py-4 bg-white/40 flex items-center justify-between hover:bg-white/60 transition-colors group">
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm text-neutral-900 truncate">{item.productName}</p>
                  <p className="text-[11px] font-medium text-neutral-500 mt-1 tracking-wide">
                    {item.purchaseCount} purchases · Avg {item.averageQuantity} items
                  </p>
                </div>
                {product && (
                  <button
                    onClick={() => addItem(product, item.averageQuantity)}
                    className="flex items-center gap-1.5 text-xs font-bold text-white bg-primary-500 px-4 py-2 rounded-xl hover:bg-primary-600 transition-all active:scale-95 shadow-md shadow-primary-500/20 ml-3 opacity-90 group-hover:opacity-100"
                  >
                    <RotateCcw size={14} strokeWidth={2.5} /> Buy Again
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Recently Bought */}
      <section className="animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <div className="flex items-center gap-2 mb-5">
          <Clock size={20} className="text-primary-400" strokeWidth={2.5} />
          <h2 className="text-lg font-bold text-neutral-800 tracking-tight">Recently Bought</h2>
        </div>
        <div className="space-y-3">
          {sortedHistory.map((item, idx) => {
            const product = products.find(p => p.id === item.productId);
            return (
              <div key={item.productId} className="animate-slide-up glass-panel px-5 py-4 rounded-2xl shadow-sm flex items-center justify-between group hover:shadow-glass hover:bg-white/60 transition-all" style={{ animationDelay: `${0.1 + (idx * 0.05)}s`, animationFillMode: 'both' }}>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm text-neutral-900 truncate">{item.productName}</p>
                  <p className="text-[11px] font-medium text-neutral-500 mt-1 tracking-wide">
                    {formatDistanceToNow(item.lastPurchased, { addSuffix: true })}
                  </p>
                </div>
                {product && (
                  <button
                    onClick={() => addItem(product, 1)}
                    className="w-10 h-10 rounded-xl bg-white/50 text-neutral-600 flex items-center justify-center hover:bg-primary-500 hover:text-white transition-all shadow-sm active:scale-95 ml-3"
                    aria-label={`Buy ${item.productName} again`}
                  >
                    <Plus size={18} strokeWidth={2.5} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
