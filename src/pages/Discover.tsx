import { useState, useMemo } from 'react';
import { useProductStore } from '../store/useProductStore';
import ProductCard from '../components/ProductCard';
import { Search, X, Filter } from 'lucide-react';
import { clsx } from 'clsx';

export default function Discover() {
  const { products, searchProducts } = useProductStore();
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [priceMax, setPriceMax] = useState<number | ''>('');
  const [showFilters, setShowFilters] = useState(false);

  const categories = useMemo(() => {
    const cats = [...new Set(products.map(p => p.category))];
    return ['All', ...cats];
  }, [products]);

  const brands = useMemo(() => [...new Set(products.map(p => p.brand))].sort(), [products]);
  const [selectedBrand, setSelectedBrand] = useState('All');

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
    setQuery(''); setActiveCategory('All'); setPriceMax(''); setSelectedBrand('All');
  };
  const hasFilters = query || activeCategory !== 'All' || priceMax || selectedBrand !== 'All';

  return (
    <div className="animate-fade-in relative z-10">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight drop-shadow-sm text-gradient pb-1">Discover</h1>
          <p className="text-sm text-neutral-500 mt-1 font-medium">Find exactly what you need</p>
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={clsx(
            "flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl transition-all shadow-sm md:hidden",
            showFilters ? "bg-primary-500 text-white shadow-primary-500/20" : "glass-panel text-neutral-600 hover:text-primary-600"
          )}
        >
          <Filter size={14} /> Filters
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative mb-4">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <Search size={18} className="text-primary-400" strokeWidth={2.5} />
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setActiveCategory('All'); }}
          placeholder="Search products…"
          className="w-full glass-panel rounded-2xl py-3.5 pl-12 pr-10 focus:outline-none focus:ring-2 focus:ring-primary-400 text-sm font-medium text-neutral-900 placeholder-neutral-500 shadow-sm transition-all"
        />
        {query && (
          <button onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 bg-white/50 p-1 rounded-full backdrop-blur-sm">
            <X size={16} />
          </button>
        )}
      </div>

      {/* Filters row */}
      <div className={clsx("md:flex gap-3 mb-6", showFilters ? "flex flex-col" : "hidden md:flex md:flex-row")}>
        <div className="relative flex-1">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400 text-xs font-bold">₹ Max</span>
          <input
            type="number"
            value={priceMax}
            onChange={(e) => setPriceMax(e.target.value ? parseInt(e.target.value) : '')}
            placeholder="Any"
            className="w-full glass-panel rounded-xl py-2.5 pl-14 pr-4 focus:outline-none focus:ring-2 focus:ring-primary-400 text-sm font-medium text-neutral-900 placeholder-neutral-500 shadow-sm"
          />
        </div>
        <select
          value={selectedBrand}
          onChange={(e) => setSelectedBrand(e.target.value)}
          className="glass-panel rounded-xl py-2.5 px-4 text-sm font-medium text-neutral-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-400 outline-none appearance-none"
        >
          <option value="All">All Brands</option>
          {brands.map(b => <option key={b} value={b}>{b}</option>)}
        </select>
      </div>

      {/* Category pills */}
      <div className="flex gap-2.5 overflow-x-auto pb-4 mb-6 scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => { setActiveCategory(cat); setQuery(''); }}
            className={clsx(
              "whitespace-nowrap px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm",
              activeCategory === cat
                ? "bg-neutral-800 text-white shadow-md shadow-neutral-800/20 scale-105"
                : "glass-panel text-neutral-600 hover:text-primary-600 hover:bg-white/60"
            )}
          >
            {cat}
          </button>
        ))}
        {hasFilters && (
          <button onClick={clearFilters} className="whitespace-nowrap px-4 py-2 rounded-xl text-xs font-bold text-red-500 glass-panel border-red-200/50 hover:bg-red-50/50 transition-colors flex items-center gap-1.5 shadow-sm">
            <X size={14} strokeWidth={3} /> Clear
          </button>
        )}
      </div>

      {/* Results */}
      <p className="text-[11px] font-bold text-neutral-500 uppercase tracking-widest mb-4 ml-1">{displayedProducts.length} product{displayedProducts.length !== 1 ? 's' : ''}</p>
      {displayedProducts.length === 0 ? (
        <div className="text-center py-24 glass-panel rounded-[2rem] shadow-glass mt-4">
          <Search size={32} className="mx-auto text-primary-300 mb-4" strokeWidth={2} />
          <p className="text-neutral-800 text-lg font-bold mb-1">No products match</p>
          <p className="text-neutral-500 text-sm font-medium">Try a different name, brand, or price.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5 pb-10">
          {displayedProducts.map((product, idx) => (
            <div key={product.id} className="animate-slide-up" style={{ animationDelay: `${0.1 + (idx * 0.05)}s`, animationFillMode: 'both' }}>
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
