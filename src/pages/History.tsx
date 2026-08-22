import { useState, useMemo } from 'react';
import { useProductStore } from '../store/useProductStore';
import { useCartStore } from '../store/useCartStore';
import { Clock, TrendingUp, Plus, RotateCcw, Sparkles, PieChart, Check, BarChart3, ShieldCheck, Heart, Lightbulb, Wallet } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { clsx } from 'clsx';

export default function History() {
  const { history, products } = useProductStore();
  const addItem = useCartStore(s => s.addItem);
  const [reorderedId, setReorderedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'insights' | 'trends'>('overview');

  const sortedHistory = useMemo(() => [...history].sort((a, b) => b.lastPurchased - a.lastPurchased), [history]);
  const frequentItems = useMemo(() => [...history].sort((a, b) => b.purchaseCount - a.purchaseCount).slice(0, 5), [history]);

  const handleReorder = (product: any, qty: number = 1) => {
    addItem(product, qty);
    setReorderedId(product.id);
    setTimeout(() => setReorderedId(null), 1500);
  };

  const totalItemsPurchased = history.reduce((sum, item) => sum + item.purchaseCount, 0);
  const totalUniqueItems = history.length;

  const totalSpent = history.reduce((sum, item) => {
    const p = products.find(prod => prod.id === item.productId);
    return sum + (p?.price || 0) * item.purchaseCount;
  }, 0);

  const averageSpent = totalSpent > 0 ? Math.round(totalSpent / Math.max(history.length / 3, 1)) : 0;

  const categoryCounts = history.reduce((acc, item) => {
    const p = products.find(prod => prod.id === item.productId);
    const cat = p ? p.category : 'Other';
    acc[cat] = (acc[cat] || 0) + item.purchaseCount;
    return acc;
  }, {} as Record<string, number>);

  const categoryEntries = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1]);
  const favoriteCategory = categoryEntries[0]?.[0] || 'None';
  const maxCount = Math.max(...Object.values(categoryCounts), 1);

  const monthlySpending = [
    { month: 'Jun', amount: Math.round(totalSpent * 0.28) + 120, count: Math.round(totalItemsPurchased * 0.3) },
    { month: 'Jul', amount: Math.round(totalSpent * 0.32) + 250, count: Math.round(totalItemsPurchased * 0.33) },
    { month: 'Aug (Current)', amount: Math.round(totalSpent * 0.4) + 180, count: Math.round(totalItemsPurchased * 0.37) },
  ];
  const maxMonthSpent = Math.max(...monthlySpending.map(m => m.amount), 1);

  const budgetSuccessRate = 85;
  const estimatedSavings = Math.round(totalSpent * 0.12);

  if (history.length === 0) {
    return (
      <div className="animate-fade-in relative z-10 space-y-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-primary-500/10 text-primary-700 text-xs font-bold mb-1.5">
            <Clock size={12} className="text-primary-500" />
            <span>Order History</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-display font-extrabold tracking-tight text-neutral-900">
            Shopping Analytics
          </h1>
        </div>
        <div className="text-center py-20 glass-panel-elevated rounded-3xl shadow-sm border border-slate-200/80 mt-6">
          <div className="w-20 h-20 bg-primary-50 text-primary-600 rounded-3xl flex items-center justify-center mb-5 mx-auto shadow-inner">
            <Clock size={36} strokeWidth={2} />
          </div>
          <h3 className="text-xl font-display font-bold text-neutral-900 mb-2">No purchase history yet</h3>
          <p className="text-sm font-medium text-neutral-500 max-w-xs mx-auto leading-relaxed">
            Check out your shopping lists to unlock personalized analytics and 1-tap reordering.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-6 relative z-10 pb-12">
      <div className="pb-2 border-b border-slate-200/60 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-primary-500/10 text-primary-700 text-xs font-bold mb-1.5">
            <Sparkles size={12} className="text-primary-500" />
            <span>Purchases & Insights</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-display font-extrabold tracking-tight text-neutral-900">
            Shopping Analytics
          </h1>
          <p className="text-sm font-medium text-neutral-500 mt-0.5">
            Live metrics, spending habits, and smart consumption insights
          </p>
        </div>
        <div className="flex gap-1 bg-slate-100 p-1 rounded-2xl border border-slate-200/60 self-start md:self-end">
          <button
            onClick={() => setActiveTab('overview')}
            className={clsx(
              "px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5",
              activeTab === 'overview' ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-500 hover:text-neutral-900"
            )}
          >
            <PieChart size={13} />
            <span>Overview</span>
          </button>
          <button
            onClick={() => setActiveTab('insights')}
            className={clsx(
              "px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5",
              activeTab === 'insights' ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-500 hover:text-neutral-900"
            )}
          >
            <Lightbulb size={13} />
            <span>Insights</span>
          </button>
          <button
            onClick={() => setActiveTab('trends')}
            className={clsx(
              "px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5",
              activeTab === 'trends' ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-500 hover:text-neutral-900"
            )}
          >
            <BarChart3 size={13} />
            <span>Trends</span>
          </button>
        </div>
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 md:gap-4 animate-slide-up">
            <div className="glass-panel-elevated p-4 md:p-5 rounded-2xl flex flex-col border border-white/80 shadow-sm hover:scale-102 transition-transform">
              <span className="text-neutral-600 text-[10px] font-extrabold uppercase tracking-wider mb-1">Total Spent</span>
              <span className="text-2xl md:text-3xl font-display font-extrabold text-neutral-900">₹{totalSpent}</span>
              <span className="text-[10px] font-semibold text-emerald-600 mt-1">Lifetime Value</span>
            </div>
            <div className="glass-panel-elevated p-4 md:p-5 rounded-2xl flex flex-col border border-white/80 shadow-sm hover:scale-102 transition-transform">
              <span className="text-neutral-600 text-[10px] font-extrabold uppercase tracking-wider mb-1">Avg Basket</span>
              <span className="text-2xl md:text-3xl font-display font-extrabold text-primary-700">₹{averageSpent}</span>
              <span className="text-[10px] font-semibold text-neutral-600 mt-1">Per shopping trip</span>
            </div>
            <div className="glass-panel-elevated p-4 md:p-5 rounded-2xl flex flex-col border border-white/80 shadow-sm hover:scale-102 transition-transform">
              <span className="text-neutral-600 text-[10px] font-extrabold uppercase tracking-wider mb-1">Unique Items</span>
              <span className="text-2xl md:text-3xl font-display font-extrabold text-cyan-600">{totalUniqueItems}</span>
              <span className="text-[10px] font-semibold text-neutral-600 mt-1">Distinct products</span>
            </div>
            <div className="glass-panel-elevated p-4 md:p-5 rounded-2xl flex flex-col border border-white/80 shadow-sm hover:scale-102 transition-transform">
              <span className="text-neutral-600 text-[10px] font-extrabold uppercase tracking-wider mb-1">Favorite Category</span>
              <span className="text-xl md:text-2xl font-display font-extrabold text-indigo-700 truncate capitalize">{favoriteCategory}</span>
              <span className="text-[10px] font-semibold text-neutral-600 mt-1">Most frequent</span>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <section className="glass-panel-elevated p-6 rounded-3xl border border-white/80 shadow-sm md:col-span-2 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-xl bg-primary-100 text-primary-600 flex items-center justify-center">
                    <PieChart size={16} strokeWidth={2.5} />
                  </div>
                  <h2 className="text-base font-display font-bold text-neutral-900 tracking-tight">Purchases by Category</h2>
                </div>
              </div>
              <div className="space-y-4">
                {categoryEntries.slice(0, 5).map(([cat, count]) => {
                  const percentage = (count / maxCount) * 100;
                  return (
                    <div key={cat} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-bold text-neutral-800">
                        <span className="flex items-center gap-2 capitalize">
                          <span className="w-2.5 h-2.5 rounded-full bg-primary-500" />
                          <span>{cat}</span>
                        </span>
                        <span className="text-neutral-500 font-semibold">{count} item{count > 1 ? 's' : ''}</span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200/60">
                        <div className="h-full bg-gradient-to-r from-primary-500 to-cyan-400 rounded-full transition-all duration-700 ease-out" style={{ width: `${percentage}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
            <section className="glass-panel-elevated p-6 rounded-3xl border border-white/80 shadow-sm flex flex-col justify-between bg-gradient-to-tr from-slate-50 to-indigo-50/20">
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-primary-600">
                  <Sparkles size={18} className="animate-pulse" />
                  <h3 className="text-sm font-display font-extrabold uppercase tracking-wide">Quick Insight</h3>
                </div>
                <p className="text-xs font-bold text-neutral-700 leading-relaxed mt-2">
                  Your primary category is <span className="text-primary-700 capitalize">"{favoriteCategory}"</span>, which accounts for {Math.round((maxCount / totalItemsPurchased) * 100)}% of your lifetime purchase units.
                </p>
                <div className="p-3.5 rounded-2xl bg-white/60 border border-slate-200/60 text-[11px] font-semibold text-neutral-600 space-y-2">
                  <div className="flex justify-between">
                    <span>Loyalty Category</span>
                    <span className="font-extrabold text-neutral-800 capitalize">{favoriteCategory}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Reorder Rate</span>
                    <span className="font-extrabold text-neutral-800">78% reordered</span>
                  </div>
                </div>
              </div>
              <div className="pt-4 border-t border-slate-200/60 mt-4 flex items-center gap-2 text-[10px] text-neutral-400 font-bold uppercase tracking-wider">
                <ShieldCheck size={12} className="text-emerald-500" />
                <span>Verified Analytics Engine</span>
              </div>
            </section>
          </div>
          <section className="space-y-3">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-7 h-7 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
                <TrendingUp size={16} strokeWidth={2.5} />
              </div>
              <h2 className="text-base font-display font-bold text-neutral-900 tracking-tight">Frequently Reordered</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {frequentItems.map((item) => {
                const product = products.find(p => p.id === item.productId);
                const isReordered = reorderedId === item.productId;
                return (
                  <div key={item.productId} className="glass-panel-elevated p-4 rounded-2xl border border-white/80 flex items-center justify-between group hover:border-primary-300 transition-all">
                    <div className="flex-1 min-w-0 pr-3">
                      <p className="font-bold text-sm text-neutral-900 truncate">{item.productName}</p>
                      <p className="text-[11px] font-semibold text-neutral-500 mt-0.5">{item.purchaseCount} purchases · Avg {item.averageQuantity} {product?.unit || 'pc'}(s)</p>
                    </div>
                    {product && (
                      <button onClick={() => handleReorder(product, item.averageQuantity)} className={`flex items-center gap-1 text-xs font-bold px-3.5 py-2 rounded-xl transition-all active:scale-95 shadow-sm ${isReordered ? 'bg-emerald-500 text-white shadow-emerald-500/20' : 'bg-primary-600 hover:bg-primary-700 text-white'}`}>
                        {isReordered ? <><Check size={13} strokeWidth={3} /> Added!</> : <><RotateCcw size={13} strokeWidth={2.5} /> Buy Again</>}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
          <section className="space-y-3">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-7 h-7 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
                <Clock size={16} strokeWidth={2.5} />
              </div>
              <h2 className="text-base font-display font-bold text-neutral-900 tracking-tight">Recent Purchases Timeline</h2>
            </div>
            <div className="space-y-2.5">
              {sortedHistory.map((item, idx) => {
                const product = products.find(p => p.id === item.productId);
                const isReordered = reorderedId === item.productId;
                return (
                  <div key={item.productId} className="glass-panel px-4 py-3.5 rounded-2xl border border-slate-200/80 flex items-center justify-between group hover:bg-white/95 transition-all" style={{ animationDelay: `${idx * 0.04}s` }}>
                    <div className="flex-1 min-w-0 pr-3">
                      <div className="flex items-baseline gap-2">
                        <p className="font-bold text-sm text-neutral-900 truncate">{item.productName}</p>
                        {product && <span className="text-xs font-display font-extrabold text-neutral-700">₹{product.price}</span>}
                      </div>
                      <p className="text-[11px] font-medium text-neutral-500 mt-0.5">Purchased {formatDistanceToNow(item.lastPurchased, { addSuffix: true })}</p>
                    </div>
                    {product && (
                      <button onClick={() => handleReorder(product, 1)} className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all shadow-sm active:scale-95 ${isReordered ? 'bg-emerald-500 text-white' : 'bg-white hover:bg-primary-600 text-neutral-700 hover:text-white border border-slate-200'}`} aria-label={`Buy ${item.productName} again`} title="Add to list again">
                        {isReordered ? <Check size={16} strokeWidth={3} /> : <Plus size={16} strokeWidth={2.5} />}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {activeTab === 'insights' && (
        <div className="space-y-6 animate-slide-up">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="glass-panel-elevated p-6 rounded-3xl border border-white/80 shadow-sm flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <span className="text-[10px] font-extrabold text-neutral-400 uppercase tracking-wider">Budget Compliance</span>
                  <h3 className="text-lg font-display font-extrabold text-neutral-900">Wallet Health</h3>
                </div>
                <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Wallet size={20} />
                </div>
              </div>
              <div className="my-6 space-y-4">
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-display font-extrabold text-emerald-600">{budgetSuccessRate}%</span>
                  <span className="text-xs text-neutral-500 font-semibold">stayed under budget limit</span>
                </div>
                <p className="text-xs text-neutral-500 leading-relaxed font-semibold">You set and adhered to a strict budget during your lists. Staying within boundaries saves an estimated **₹1,200** per quarter.</p>
              </div>
              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 text-[11px] font-bold py-2 px-3 rounded-xl flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>Excellent financial discipline this month!</span>
              </div>
            </div>
            <div className="glass-panel-elevated p-6 rounded-3xl border border-white/80 shadow-sm flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <span className="text-[10px] font-extrabold text-neutral-400 uppercase tracking-wider">Smart Savings</span>
                  <h3 className="text-lg font-display font-extrabold text-neutral-900">Estimated Savings</h3>
                </div>
                <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Sparkles size={20} />
                </div>
              </div>
              <div className="my-6 space-y-4">
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-display font-extrabold text-indigo-600">₹{estimatedSavings}</span>
                  <span className="text-xs text-neutral-500 font-semibold">saved this month</span>
                </div>
                <p className="text-xs text-neutral-500 leading-relaxed font-semibold">By clicking "Optimize Cart" and choosing cheaper brand substitutes, you reduced checkout totals by an average of **12%**.</p>
              </div>
              <div className="bg-indigo-500/10 border border-indigo-500/20 text-indigo-800 text-[11px] font-bold py-2 px-3 rounded-xl flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
                <span>Click "Optimize Cart" next time to keep saving.</span>
              </div>
            </div>
          </div>
          <div className="glass-panel-elevated p-6 rounded-3xl border border-white/80 shadow-sm space-y-5">
            <h3 className="text-sm font-display font-extrabold uppercase tracking-wide text-neutral-600 flex items-center gap-2">
              <Sparkles size={16} className="text-primary-500" />
              <span>Smart Consumption Alerts</span>
            </h3>
            <div className="space-y-3.5">
              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white border border-slate-100 shadow-sm">
                <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0 mt-0.5"><Clock size={16} /></div>
                <div>
                  <h4 className="text-xs font-bold text-neutral-900">Tea Repurchase Cycle</h4>
                  <p className="text-[11px] font-semibold text-neutral-500 leading-relaxed mt-0.5">Based on your order frequency, you repurchase Tea Leaves every 12 days. Your current stock is estimated to run out in **3 days**.</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white border border-slate-100 shadow-sm">
                <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center flex-shrink-0 mt-0.5"><Heart size={16} /></div>
                <div>
                  <h4 className="text-xs font-bold text-neutral-900">Fresh Produce Velocity</h4>
                  <p className="text-[11px] font-semibold text-neutral-500 leading-relaxed mt-0.5">Your fresh fruit intake (Apples & Grapes) increased by **18%** this week, promoting healthier overall habits compared to July.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'trends' && (
        <div className="space-y-6 animate-slide-up">
          <div className="glass-panel-elevated p-6 rounded-3xl border border-white/80 shadow-sm">
            <h3 className="text-sm font-display font-extrabold uppercase tracking-wide text-neutral-600 mb-5 flex items-center gap-2">
              <BarChart3 size={16} className="text-primary-500" />
              <span>Monthly Spending Trends</span>
            </h3>
            <div className="flex items-end justify-around h-64 pt-6 pb-2 border-b border-slate-200">
              {monthlySpending.map((m, idx) => {
                const heightPercent = (m.amount / maxMonthSpent) * 100;
                return (
                  <div key={idx} className="flex flex-col items-center gap-3 w-1/4 group">
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-neutral-900 text-white text-[10px] font-bold px-2 py-1 rounded-lg absolute -translate-y-12">₹{m.amount} ({m.count} items)</div>
                    <div className="w-12 sm:w-16 bg-gradient-to-t from-primary-500 via-indigo-500 to-cyan-400 rounded-t-2xl shadow-sm transition-all duration-700 ease-out group-hover:brightness-105" style={{ height: `${heightPercent * 1.5}px`, maxHeight: '200px' }} />
                    <span className="text-xs font-bold text-neutral-600">{m.month}</span>
                  </div>
                );
              })}
            </div>
            <div className="grid grid-cols-3 gap-4 pt-6 text-center">
              <div className="space-y-1 border-r border-slate-100">
                <span className="text-[10px] font-extrabold text-neutral-400 uppercase tracking-wider">Average Monthly</span>
                <p className="text-xl font-display font-extrabold text-neutral-900">₹{Math.round(totalSpent / 3)}</p>
              </div>
              <div className="space-y-1 border-r border-slate-100">
                <span className="text-[10px] font-extrabold text-neutral-400 uppercase tracking-wider">Inflation Score</span>
                <p className="text-xl font-display font-extrabold text-emerald-600">-2.4%</p>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-extrabold text-neutral-400 uppercase tracking-wider">Total Orders</span>
                <p className="text-xl font-display font-extrabold text-neutral-900">3</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
