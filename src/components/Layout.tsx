import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import BottomNav from './BottomNav';
import { ShoppingBag, Search, Sparkles, ChevronDown } from 'lucide-react';
import { useCartStore } from '../store/useCartStore';
import { useProductStore } from '../store/useProductStore';

export default function Layout() {
  const items = useCartStore(state => state.items);
  const language = useProductStore(state => state.language);
  const setLanguage = useProductStore(state => state.setLanguage);
  const navigate = useNavigate();
  const location = useLocation();
  const uncompletedCount = items.filter(i => !i.completed).length;

  const languages = [
    { code: 'en-IN', label: 'English (IN)' },
    { code: 'en-US', label: 'English (US)' },
    { code: 'hi-IN', label: 'हिन्दी (IN)' },
    { code: 'en-IN', label: 'Hinglish' },
  ];

  return (
    <div className="min-h-screen relative font-sans selection:bg-primary-500/20 selection:text-primary-900 text-neutral-900">
      {/* Animated Ambient Mesh Background */}
      <div className="mesh-bg" />

      {/* Top Floating Dynamic Island Bar */}
      <header className="fixed top-4 left-1/2 -translate-x-1/2 w-[92%] max-w-2xl z-50">
        <div className="animate-slide-down glass-panel-elevated rounded-full h-14 flex items-center justify-between px-3 md:px-4 shadow-glass hover:shadow-glass-hover transition-all duration-500 border border-white/60">
          
          {/* Brand Logo & Name */}
          <button 
            onClick={() => navigate('/')} 
            className="flex items-center gap-2.5 group px-2 py-1 rounded-full hover:bg-white/50 transition-all duration-300 active:scale-95"
            aria-label="Go to Home"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-600 via-primary-600 to-cyan-400 text-white flex items-center justify-center font-display font-extrabold text-sm shadow-md shadow-primary-500/20 group-hover:scale-105 group-hover:rotate-3 transition-transform duration-300 ring-2 ring-white/80">
              C
            </div>
            <div className="flex flex-col items-start text-left">
              <span className="font-display font-bold text-sm tracking-tight text-neutral-900 leading-none">
                Cartly<span className="text-primary-600">.ai</span>
              </span>
              <span className="text-[9px] font-semibold text-neutral-600 uppercase tracking-widest leading-tight">
                Voice Assistant
              </span>
            </div>
          </button>

          {/* Center Status Pill */}
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[11px] font-semibold text-emerald-700">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>AI Ready</span>
          </div>

          {/* Right Action Tools */}
          <div className="flex items-center gap-1.5">
            {/* Language Selector */}
            <div className="relative flex items-center">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="appearance-none bg-white/60 hover:bg-white/90 border border-slate-200/80 backdrop-blur-md rounded-xl text-xs font-semibold text-neutral-700 outline-none cursor-pointer py-1.5 pl-2.5 pr-6 shadow-sm transition-all focus:ring-2 focus:ring-primary-500/30"
                aria-label="Select voice language"
              >
                {languages.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
              <ChevronDown size={12} className="absolute right-2 text-neutral-600 pointer-events-none" />
            </div>

            {/* Quick Search Button */}
            <button
              onClick={() => navigate('/discover')}
              className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-300 ${
                location.pathname === '/discover'
                  ? 'bg-primary-500 text-white shadow-md shadow-primary-500/25 scale-105'
                  : 'text-neutral-600 hover:text-primary-600 hover:bg-white/80 bg-white/40'
              }`}
              aria-label="Search catalog"
              title="Search products"
            >
              <Search size={17} strokeWidth={2.2} />
            </button>

            {/* Cart / Shopping List Pill Button */}
            <button
              onClick={() => navigate('/list')}
              className={`relative h-9 px-3 rounded-xl flex items-center gap-1.5 font-semibold text-xs transition-all duration-300 ${
                location.pathname === '/list'
                  ? 'bg-neutral-900 text-white shadow-md shadow-neutral-900/20'
                  : 'text-neutral-700 hover:text-neutral-900 hover:bg-white/80 bg-white/40'
              }`}
              aria-label="View shopping list"
            >
              <ShoppingBag size={16} strokeWidth={2.2} />
              <span className="hidden xs:inline">List</span>
              {uncompletedCount > 0 && (
                <span className="min-w-[18px] h-[18px] px-1 bg-primary-600 text-white text-[10px] font-bold flex items-center justify-center rounded-full ring-2 ring-white shadow-sm">
                  {uncompletedCount}
                </span>
              )}
            </button>
          </div>

        </div>
      </header>

      {/* Main Page Area */}
      <main className="pt-24 pb-32 px-4 md:px-6 w-full max-w-4xl mx-auto relative z-10 min-h-screen flex flex-col">
        <Outlet />
      </main>

      {/* Floating Bottom Nav Pill */}
      <div className="fixed bottom-5 left-1/2 -translate-x-1/2 w-[92%] max-w-md z-50">
        <div className="glass-panel-elevated rounded-[2.5rem] shadow-glass hover:shadow-glass-hover transition-all duration-500 border border-white/70">
          <BottomNav />
        </div>
      </div>
    </div>
  );
}
