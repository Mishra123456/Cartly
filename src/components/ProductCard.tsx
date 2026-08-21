import { Product } from '../types';
import { Plus } from 'lucide-react';
import { useCartStore } from '../store/useCartStore';
import { categoryEmoji } from '../data/mockData';
import { useState } from 'react';


export default function ProductCard({ product, reason }: { product: Product, reason?: string }) {
  const addItem = useCartStore(state => state.addItem);
  const [imgError, setImgError] = useState(false);
  const emoji = categoryEmoji[product.category] || '📦';

  return (
    <div className="relative group rounded-2xl overflow-hidden shadow-sm hover:shadow-glass-hover transition-all duration-500 flex flex-col h-full bg-white/40">
      {/* Edge to edge Image */}
      <div className="relative w-full aspect-square bg-neutral-100 overflow-hidden">
        {!imgError ? (
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
            onError={() => setImgError(true)}
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl bg-gradient-to-br from-neutral-100 to-neutral-200">
            <span className="opacity-50">{emoji}</span>
          </div>
        )}
        
        {/* Subtle overlay gradient to ensure text readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/10 opacity-60 group-hover:opacity-80 transition-opacity duration-500" />

        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {product.seasonal && (
            <span className="glass-panel text-neutral-800 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shadow-sm border-white/40">
              Season
            </span>
          )}
          {!product.available && (
            <span className="glass-panel-dark text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shadow-sm">
              Out
            </span>
          )}
        </div>
        
        {/* Add Button - Floating over image */}
        {product.available && (
          <button
            onClick={(e) => { e.preventDefault(); addItem(product); }}
            className="absolute top-2 right-2 w-8 h-8 rounded-full glass-panel flex items-center justify-center text-neutral-800 hover:text-primary-600 hover:bg-white hover:scale-110 transition-all duration-300 shadow-sm"
            aria-label={`Add ${product.name}`}
          >
            <Plus size={18} strokeWidth={2.5} />
          </button>
        )}
      </div>

      {/* Glass Plate Data Overlay */}
      <div className="absolute bottom-0 left-0 right-0 glass-panel-dark m-2 p-2.5 rounded-xl transform translate-y-1 group-hover:translate-y-0 transition-transform duration-500">
        <p className="text-[9px] text-neutral-300 font-bold uppercase tracking-widest mb-0.5 opacity-80">{product.brand}</p>
        <h3 className="text-white font-semibold leading-tight text-[13px] line-clamp-1 mb-1">{product.name}</h3>
        
        {reason && (
          <p className="text-[10px] text-primary-300 mb-1.5 italic leading-tight">{reason}</p>
        )}
        
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-white tracking-wide">₹{product.price}</span>
          <span className="text-[10px] text-neutral-400">{product.size}</span>
        </div>
      </div>
    </div>
  );
}
