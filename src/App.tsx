import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import ShoppingList from './pages/ShoppingList';
import Discover from './pages/Discover';
import History from './pages/History';

import { useEffect } from 'react';
import { useProductStore } from './store/useProductStore';

function App() {
  const fetchProducts = useProductStore(s => s.fetchProducts);
  const isLoading = useProductStore(s => s.isLoading);
  const error = useProductStore(s => s.error);
  const products = useProductStore(s => s.products);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  if (isLoading && products.length === 0) {
    return (
      <div className="min-h-screen relative flex flex-col items-center justify-center text-neutral-900 overflow-hidden font-sans">
        {/* Same ambient background to prevent visual jump/flicker */}
        <div className="mesh-bg" />
        
        <div className="relative z-10 flex flex-col items-center glass-panel-elevated p-10 rounded-3xl border border-white/60 shadow-glass max-w-xs w-[90%] text-center animate-fade-in">
          {/* Luminous Glow Behind Loader */}
          <div className="absolute w-28 h-28 rounded-full bg-gradient-to-tr from-primary-500/20 to-cyan-500/25 blur-xl -z-10 animate-pulse" />
          
          {/* Clean Spinner Orb */}
          <div className="relative w-16 h-16 mb-6 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border-2 border-primary-500/10 border-t-primary-500 animate-spin" />
            <span className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary-500 to-indigo-500 animate-pulse shadow-sm shadow-primary-500/20" />
          </div>

          <h2 className="text-xl font-display font-extrabold tracking-tight text-neutral-900 mb-1.5">
            Cartly AI
          </h2>
          <p className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider animate-pulse">
            Connecting Live Catalog…
          </p>
        </div>
      </div>
    );
  }

  if (error && products.length === 0) {
    return (
      <div className="min-h-screen relative flex flex-col items-center justify-center text-neutral-900 px-6 text-center font-sans overflow-hidden">
        <div className="mesh-bg" />

        <div className="relative z-10 glass-panel-elevated p-8 rounded-3xl border border-rose-500/20 max-w-sm w-full shadow-glass animate-fade-in">
          <div className="w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-center justify-center mx-auto mb-5">
            <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-xl font-display font-extrabold text-neutral-900 mb-1.5">Connection Failed</h2>
          <p className="text-xs font-semibold text-neutral-500 mb-6 leading-relaxed">
            {error || 'Unable to sync live grocery catalog. Check your internet connection.'}
          </p>
          <button
            onClick={() => fetchProducts()}
            className="w-full py-3 bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-700 hover:to-indigo-700 text-white font-bold text-xs rounded-xl shadow-md transition-all active:scale-95"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="list" element={<ShoppingList />} />
          <Route path="discover" element={<Discover />} />
          <Route path="history" element={<History />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
