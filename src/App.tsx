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
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white">
        <div className="w-20 h-20 rounded-full border-2 border-primary-500/30 border-t-primary-500 animate-spin mb-6" />
        <h2 className="text-xl font-bold tracking-widest uppercase text-primary-300 animate-pulse">Initializing System</h2>
        <p className="text-neutral-500 text-sm mt-2">Connecting to live data...</p>
      </div>
    );
  }

  if (error && products.length === 0) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white px-6 text-center">
        <div className="text-red-500 mb-4">
          <svg className="w-16 h-16 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-red-400 mb-2">Connection Failed</h2>
        <p className="text-neutral-400 mb-8 max-w-sm">{error}</p>
        <button onClick={() => fetchProducts()} className="px-6 py-3 bg-red-500/20 text-red-400 font-bold rounded-xl hover:bg-red-500/30 transition-colors">
          Retry Connection
        </button>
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
