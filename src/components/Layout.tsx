import { Outlet, useNavigate } from 'react-router-dom';
import BottomNav from './BottomNav';
import { ShoppingCart, Search } from 'lucide-react';
import { useCartStore } from '../store/useCartStore';
import { useProductStore } from '../store/useProductStore';

export default function Layout() {
  const items = useCartStore(state => state.items);
  const language = useProductStore(state => state.language);
  const setLanguage = useProductStore(state => state.setLanguage);
  const navigate = useNavigate();
  const uncompletedCount = items.filter(i => !i.completed).length;

  return (
    <div className="min-h-screen relative font-sans selection:bg-primary-200">
      {/* Animated Spatial Background */}
      <div className="mesh-bg" />

      {/* Dynamic Island / Floating Top Bar */}
      <header className="fixed top-4 left-1/2 -translate-x-1/2 w-[90%] max-w-xl z-50">
        <div className="animate-slide-up glass-panel rounded-[2rem] h-14 flex items-center justify-between px-3 pr-4 shadow-glass hover:shadow-glass-hover transition-shadow duration-500">
          
          <button onClick={() => navigate('/')} className="flex items-center gap-2 group px-2 py-1 rounded-full hover:bg-white/30 transition-colors">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary-400 to-accent-400 text-white flex items-center justify-center font-bold text-sm shadow-md group-hover:scale-105 transition-transform">
              C
            </div>
            <span className="font-semibold tracking-tight text-neutral-800">Cartly</span>
          </button>

          <div className="flex items-center gap-2">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="bg-white/40 border border-white/20 backdrop-blur-md rounded-xl text-xs font-bold text-neutral-700 outline-none cursor-pointer py-1.5 px-2 hover:bg-white/60 transition-colors shadow-sm"
            >
              <option value="en-IN">🇬🇧 EN-IN</option>
              <option value="en-US">🇺🇸 EN-US</option>
              <option value="hi-IN">🇮🇳 HI</option>
              <option value="es-ES">🇪🇸 ES</option>
            </select>

            <button
              onClick={() => navigate('/discover')}
              className="w-10 h-10 rounded-full flex items-center justify-center text-neutral-600 hover:text-primary-600 hover:bg-white/40 transition-all"
              aria-label="Search"
            >
              <Search size={20} strokeWidth={2.5} />
            </button>
            <button
              onClick={() => navigate('/list')}
              className="relative w-10 h-10 rounded-full flex items-center justify-center text-neutral-600 hover:text-primary-600 hover:bg-white/40 transition-all"
              aria-label="Shopping cart"
            >
              <ShoppingCart size={20} strokeWidth={2.5} />
              {uncompletedCount > 0 && (
                <span className="absolute top-1.5 right-1 w-4 h-4 bg-accent-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full ring-2 ring-white/50 shadow-sm">
                  {uncompletedCount}
                </span>
              )}
            </button>
          </div>

        </div>
      </header>

      {/* Main Content Area */}
      <main className="pt-24 pb-32 px-4 md:px-6 w-full max-w-4xl mx-auto relative z-10 min-h-screen flex flex-col">
        <Outlet />
      </main>

      {/* Floating Bottom Nav Pill */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-md z-50">
        <div className="glass-panel rounded-[2.5rem] shadow-glass hover:shadow-glass-hover transition-shadow duration-500 animate-levitate">
          <BottomNav />
        </div>
      </div>
    </div>
  );
}
