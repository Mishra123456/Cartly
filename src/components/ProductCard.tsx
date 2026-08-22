import { Product } from '../types';
import { Plus, Check, Sparkles, Package } from 'lucide-react';
import { useCartStore } from '../store/useCartStore';
import { useState } from 'react';

export default function ProductCard({ product, reason }: { product: Product; reason?: string }) {
  const addItem = useCartStore(state => state.addItem);
  const [imgError, setImgError] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!product.available) return;
    addItem(product);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <div className="relative group rounded-3xl overflow-hidden glass-card flex flex-col h-full border border-slate-200/70 hover:border-primary-400/60 shadow-sm hover:shadow-glass-hover transition-all duration-500">
      
      {/* Image Container with Ambient Scrim */}
      <div className="relative w-full aspect-square bg-slate-100/80 overflow-hidden">
        {!imgError ? (
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
            onError={() => setImgError(true)}
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 bg-gradient-to-br from-slate-100 via-slate-50 to-slate-200">
            <Package size={38} strokeWidth={1.5} className="transform group-hover:scale-110 transition-transform duration-300 opacity-60" />
          </div>
        )}
        
        {/* Soft bottom gradient scrim to make card info pop */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent opacity-75 group-hover:opacity-90 transition-opacity duration-500" />

        {/* Badges (Top Left) */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5 z-10">
          {product.seasonal && (
            <span className="glass-panel text-amber-700 bg-amber-500/20 border-amber-300/40 text-[9px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-sm flex items-center gap-1 backdrop-blur-md">
              <Sparkles size={10} className="text-amber-500" /> Seasonal
            </span>
          )}
          {!product.available && (
            <span className="bg-rose-500/90 text-white text-[9px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-sm backdrop-blur-md">
              Out of stock
            </span>
          )}
          {product.available && (
            <span className="hidden group-hover:inline-block glass-panel text-emerald-700 bg-emerald-500/15 border-emerald-300/40 text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider shadow-sm animate-fade-in backdrop-blur-md">
              In Stock
            </span>
          )}
        </div>
        
        {/* Quick Add Floating Button (Top Right) */}
        {product.available && (
          <button
            onClick={handleAdd}
            className={`absolute top-2.5 right-2.5 z-10 w-9 h-9 rounded-2xl flex items-center justify-center transition-all duration-300 shadow-md ${
              justAdded
                ? 'bg-emerald-500 text-white scale-110 shadow-emerald-500/30'
                : 'glass-panel text-neutral-800 hover:text-white hover:bg-primary-600 hover:scale-110 active:scale-95'
            }`}
            aria-label={`Add ${product.name} to list`}
            title={`Add ${product.name}`}
          >
            {justAdded ? (
              <Check size={18} strokeWidth={3} className="animate-fade-in" />
            ) : (
              <Plus size={18} strokeWidth={2.5} />
            )}
          </button>
        )}
      </div>

      {/* Floating Bottom Card Details Sheet */}
      <div className="p-3.5 flex flex-col justify-between flex-1 bg-white/90 backdrop-blur-md">
        <div>
          <div className="flex items-center justify-between gap-1 mb-1">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-primary-600 truncate">
              {product.brand}
            </span>
            <span className="text-[10px] font-semibold text-neutral-600 bg-slate-100 px-2 py-0.5 rounded-md">
              {product.size}
            </span>
          </div>

          <h3 className="text-neutral-900 font-bold text-sm leading-snug line-clamp-1 group-hover:text-primary-700 transition-colors">
            {product.name}
          </h3>
          
          {reason && (
            <div className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50/80 px-2 py-0.5 rounded-md border border-emerald-200/50">
              <Sparkles size={11} className="text-emerald-500 flex-shrink-0" />
              <span className="truncate">{reason}</span>
            </div>
          )}
        </div>

        <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between">
          <div className="flex items-baseline gap-1">
            <span className="text-base font-display font-extrabold text-neutral-900">
              ₹{product.price}
            </span>
            <span className="text-[10px] font-medium text-neutral-600">
              /{product.unit}
            </span>
          </div>

          {product.available ? (
            <button
              onClick={handleAdd}
              className="text-xs font-bold text-primary-600 hover:text-primary-800 transition-colors flex items-center gap-1 active:scale-95"
            >
              {justAdded ? (
                <span className="text-emerald-600 font-bold">Added ✓</span>
              ) : (
                <span>+ Add</span>
              )}
            </button>
          ) : (
            <span className="text-[11px] font-semibold text-rose-500">Unavailable</span>
          )}
        </div>
      </div>
    </div>
  );
}
