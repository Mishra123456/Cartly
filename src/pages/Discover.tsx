import { useState, useMemo } from 'react';
import { useProductStore } from '../store/useProductStore';
import ProductCard from '../components/ProductCard';
import { Search, X, Filter, Sparkles, Tag, SlidersHorizontal } from 'lucide-react';
import { categoryEmoji } from '../data/mockData';
import { clsx } from 'clsx';

export default function Discover() {
  const { products, searchProducts } = useProductStore();
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [priceMax, setPriceMax] = useState<number | ''>('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedBrand, setSelectedBrand] = useState('All');

  const categories = useMemo(() => {
    const cats = [...new Set(products.map(p => p.category))];
    return ['All', ...cats];
  }, [products]);

  const brands = useMemo(() => [...new Set(products.map(p => p.brand))].sort(), [products]);

  const pricePresets = [
    { label: 'All Prices', val: '' },
    { label: '< ₹100', val: 100 },
    { label: '< ₹250', val: 250 },
    { label: '< ₹500', val: 500 },
  ];

  const displayedProducts = useMemo(() => {
    let filtered = query.trim()
      ? searchProducts(query, priceMax || undefined)
      : activeCategory === 'All'
        ? products
        : products.filter(p => p.category === activeCategory);

    if (priceMax) filtered = filtered.filter(p => p.price <= priceMax);
    if (selectedBrand !== 'All') filtered = filtered.filter(p => p.brand === selectedBrand);

    return filtered;
  }, [query, activeCategory, priceMax, selectedBrand, products, searchProducts]);

  const clearFilters = () => {
    setQuery('');
    setActiveCategory('All');
    setPriceMax('');
    setSelectedBrand('All');
  };

  const hasFilters = query || activeCategory !== 'All' || priceMax !== '' || selectedBrand !== 'All';

  return (
    <div className="animate-fade-in relative z-10 space-y-6">
      
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-2 border-b border-slate-200/60">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-primary-500/10 text-primary-700 text-xs font-bold">
              <Sparkles size={12} className="text-primary-500" />
              <span>Catalog Explorer</span>
            </div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[11px] font-bold text-emerald-700">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Live API: Open Food Facts & Groceries</span>
            </div>
          </div>
          <h1 className="text-3xl md:text-4xl font-display font-extrabold tracking-tight text-neutral-900">
            Discover Products
          </h1>
          <p className="text-sm text-neutral-500 font-medium mt-0.5">
            Live real-time grocery catalog with instant voice commands
          </p>
        </div>

        <div className="flex items-center gap-2">
          {hasFilters && (
            <button
              onClick={clearFilters}
              className="text-xs font-bold text-rose-600 hover:text-rose-700 bg-rose-50 px-3 py-2 rounded-xl border border-rose-200/60 flex items-center gap-1.5 transition-all active:scale-95"
            >
              <X size={14} /> Clear ({[Boolean(query), activeCategory !== 'All', priceMax !== '', selectedBrand !== 'All'].filter(Boolean).length})
            </button>
          )}

          <button
            onClick={() => setShowFilters(!showFilters)}
            className={clsx(
              "flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl transition-all shadow-sm md:hidden",
              showFilters
                ? "bg-neutral-900 text-white"
                : "glass-panel text-neutral-700 hover:text-primary-600"
            )}
          >
            <SlidersHorizontal size={14} /> Filter Options
          </button>
        </div>
      </div>

      {/* Main Search Bar */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-neutral-400">
          <Search size={19} strokeWidth={2.2} />
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => { setQuery(e.target.value); }}
          placeholder="Search by product name, category, or brand (e.g. Milk, Amul, Rice)..."
          className="w-full glass-panel-elevated rounded-2xl py-3.5 pl-12 pr-12 focus:outline-none focus:ring-2 focus:ring-primary-500/40 text-sm font-medium text-neutral-900 placeholder-neutral-400 shadow-sm border border-slate-200/90 transition-all"
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 bg-slate-100 hover:bg-slate-200 p-1.5 rounded-xl transition-colors"
            aria-label="Clear search"
          >
            <X size={15} />
          </button>
        )}
      </div>

      {/* Filter Row: Price Chips & Brand Dropdown */}
      <div className={clsx(
        "gap-3 items-center",
        showFilters ? "flex flex-col sm:flex-row" : "hidden md:flex md:flex-row"
      )}>
        {/* Price Presets */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-hide w-full md:w-auto">
          <span className="text-xs font-bold text-neutral-400 mr-1 flex items-center gap-1 flex-shrink-0">
            <Tag size={13} /> Price:
          </span>
          {pricePresets.map((p, idx) => (
            <button
              key={idx}
              onClick={() => setPriceMax(p.val as any)}
              className={clsx(
                "px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border",
                priceMax === p.val
                  ? "bg-primary-600 text-white border-primary-600 shadow-sm"
                  : "glass-panel text-neutral-600 hover:text-neutral-900 border-slate-200/70"
              )}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Brand Selector */}
        <div className="w-full md:w-auto md:ml-auto flex items-center gap-2">
          <span className="text-xs font-bold text-neutral-400 hidden lg:inline">Brand:</span>
          <select
            value={selectedBrand}
            onChange={(e) => setSelectedBrand(e.target.value)}
            className="w-full md:w-48 glass-panel rounded-xl py-2 px-3.5 text-xs font-bold text-neutral-700 border border-slate-200/80 shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500/30 outline-none cursor-pointer"
          >
            <option value="All">All Brands ({brands.length})</option>
            {brands.map(b => <option key={b} value={b}>{b}</option>)}
          </select>
        </div>
      </div>

      {/* Category Pills Bar */}
      <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 md:mx-0 md:px-0 scrollbar-hide">
        {categories.map(cat => {
          const isSelected = activeCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => { setActiveCategory(cat); }}
              className={clsx(
                "whitespace-nowrap px-4 py-2.5 rounded-2xl text-xs font-bold transition-all shadow-sm active:scale-95 border",
                isSelected
                  ? "bg-neutral-900 text-white border-neutral-900 shadow-md shadow-neutral-900/15 scale-102"
                  : "glass-panel text-neutral-700 hover:text-primary-700 hover:bg-white border-slate-200/80"
              )}
            >
              <span>{cat}</span>
            </button>
          );
        })}
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between pt-1">
        <p className="text-xs font-bold text-neutral-500 uppercase tracking-wider">
          Showing {displayedProducts.length} product{displayedProducts.length !== 1 ? 's' : ''}
        </p>
        {hasFilters && (
          <span className="text-xs font-semibold text-primary-600">
            Filtered results
          </span>
        )}
      </div>

      {/* Product Grid */}
      {displayedProducts.length === 0 ? (
        <div className="text-center py-20 glass-panel-elevated rounded-3xl shadow-sm border border-slate-200/80 mt-2">
          <div className="w-16 h-16 rounded-3xl bg-primary-100 text-primary-600 flex items-center justify-center mx-auto mb-4">
            <Search size={28} strokeWidth={2} />
          </div>
          <h3 className="text-lg font-bold text-neutral-900 mb-1">No products found</h3>
          <p className="text-sm text-neutral-500 font-medium max-w-sm mx-auto mb-6">
            We couldn't find any items matching your filters. Try adjusting your search or budget filter.
          </p>
          <button
            onClick={clearFilters}
            className="px-5 py-2.5 bg-primary-600 text-white text-xs font-bold rounded-xl hover:bg-primary-700 transition-all shadow-sm"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5 pb-12">
          {displayedProducts.map((product, idx) => (
            <div
              key={product.id}
              className="animate-slide-up"
              style={{ animationDelay: `${Math.min(idx * 0.04, 0.4)}s`, animationFillMode: 'both' }}
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
