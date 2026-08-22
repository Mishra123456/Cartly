import { useState, useEffect, useMemo, useCallback } from 'react';
import { useVoiceRecognition } from '../hooks/useVoiceRecognition';
import { useCommandExecutor } from '../hooks/useCommandExecutor';
import { useAudioAnalyser } from '../hooks/useAudioAnalyser';
import { useProductStore } from '../store/useProductStore';
import ProductCard from '../components/ProductCard';
import AudioVisualizer from '../components/AudioVisualizer';
import ToastStack from '../components/ToastStack';
import { useNavigate } from 'react-router-dom';
import { Mic, MicOff, Sparkles, ArrowRight, Zap, ShieldCheck, ShoppingBag, PackagePlus, Coffee, Wallet, Search } from 'lucide-react';
import { clsx } from 'clsx';

export default function Home() {
  const voice = useVoiceRecognition();
  const { execute, toasts, dismissToast } = useCommandExecutor();
  const { getRecommendations } = useProductStore();
  const isLoading = useProductStore(s => s.isLoading);
  const language = useProductStore(s => s.language);
  const navigate = useNavigate();
  const [textInput, setTextInput] = useState('');
  const audioLevels = useAudioAnalyser(voice.isListening);

  const recommendations = useMemo(() => getRecommendations().slice(0, 4), [getRecommendations]);

  const greeting = useMemo(() => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  }, []);

  useEffect(() => {
    if (voice.result) {
      execute(voice.result);
      voice.clearResult();
    }
  }, [voice.result, execute, voice]);

  useEffect(() => {
    if (voice.voiceState === 'success' || voice.voiceState === 'error') {
      const t = setTimeout(() => voice.reset(), 4000);
      return () => clearTimeout(t);
    }
  }, [voice.voiceState, voice.reset]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (textInput.trim()) {
      voice.processText(textInput.trim());
      setTextInput('');
    }
  };

  const handleChipClick = (command: string) => {
    voice.processText(command);
  };

  const displayedTranscript = voice.transcript || voice.interimTranscript;

  const quickPrompts = [
    { label: '10kg Seb & 10kg Angur', icon: PackagePlus, cmd: '10 kilo seb 10 kilo angur', color: 'text-indigo-600 bg-indigo-50' },
    { label: '2 Milk & 1 Bread', icon: ShoppingBag, cmd: '2 milk and 1 bread', color: 'text-cyan-600 bg-cyan-50' },
    { label: 'Ingredients for Chai', icon: Coffee, cmd: 'Ingredients for tea', color: 'text-amber-600 bg-amber-50' },
    { label: 'Set budget ₹1500', icon: Wallet, cmd: 'Set budget to 1500', color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Optimize Cart', icon: Zap, cmd: 'Optimize cart', color: 'text-violet-600 bg-violet-50' },
    { label: 'Almond Milk < ₹200', icon: Search, cmd: 'Find almond milk under 200', color: 'text-blue-600 bg-blue-50' },
  ];

  return (
    <div className="flex flex-col items-center w-full animate-fade-in pb-28">
      <ToastStack toasts={toasts} onDismiss={dismissToast} />

      {/* Hero Central Voice Center */}
      <div className="flex flex-col items-center justify-center w-full pt-4 pb-8 relative">
        
        {/* Subtitle Badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-primary-500/10 via-indigo-500/10 to-cyan-500/10 border border-primary-500/20 text-xs font-bold text-primary-700 mb-4 shadow-sm backdrop-blur-md">
          <Sparkles size={13} className="text-primary-500 animate-pulse" />
          <span>AI-Powered Voice Commerce</span>
        </div>

        {/* Dynamic Greeting Title */}
        <h1 className="text-4xl md:text-5xl font-display font-extrabold tracking-tight mb-2 text-center text-neutral-900">
          {greeting}, <span className="text-gradient">Shopper</span>
        </h1>
        <p className="text-neutral-500 text-sm md:text-base font-medium mb-8 text-center max-w-md leading-relaxed">
          Speak naturally in English or Hindi, or type your shopping intent below.
        </p>

        {/* Ambient Pulsing Orb & Audio Visualizer */}
        <div className={clsx(
          "relative flex items-center justify-center transition-all duration-500 ease-in-out",
          voice.isListening ? "my-8 h-56 w-56" : "my-4 h-28 w-28"
        )}>
          {/* Orbital Wave Rings */}
          {voice.isListening && (
            <>
              <div className="absolute w-56 h-56 rounded-full border border-primary-400/30 animate-[spin_6s_linear_infinite]" />
              <div className="absolute w-64 h-64 rounded-full border border-cyan-400/20 animate-[spin_10s_linear_infinite_reverse]" />
              <AudioVisualizer levels={audioLevels} />
            </>
          )}

          {/* Luminous Glow Backdrop */}
          <div
            className={clsx(
              "absolute rounded-full blur-2xl transition-all duration-700 pointer-events-none",
              voice.isListening
                ? "w-48 h-48 bg-gradient-to-tr from-primary-500/40 via-cyan-500/30 to-rose-500/30 animate-orb-listening"
                : "w-40 h-40 bg-gradient-to-tr from-primary-500/20 via-indigo-500/15 to-cyan-500/20 animate-orb-pulse"
            )}
          />

          {/* Core Interactive Mic Button */}
          <button
            onClick={() => voice.isListening ? voice.stopListening() : voice.startListening(language)}
            className={clsx(
              "relative z-10 w-28 h-28 rounded-full flex items-center justify-center transition-all duration-500 ease-out active:scale-95 group",
              voice.isListening
                ? "bg-gradient-to-tr from-indigo-600 via-primary-600 to-rose-500 text-white shadow-orb-listening ring-4 ring-white/80"
                : "bg-gradient-to-tr from-neutral-900 via-slate-900 to-neutral-800 text-white shadow-orb hover:scale-105 hover:shadow-glass-hover ring-4 ring-white/60"
            )}
            aria-label={voice.isListening ? "Stop listening" : "Start voice assistant"}
          >
            {!voice.supported ? (
              <MicOff size={36} strokeWidth={1.8} />
            ) : (
              <div className="flex flex-col items-center">
                <Mic
                  size={38}
                  strokeWidth={voice.isListening ? 2.5 : 2}
                  className={clsx(
                    "transition-transform duration-300",
                    voice.isListening ? "animate-pulse scale-110 text-white" : "group-hover:scale-110 text-white"
                  )}
                />
              </div>
            )}
          </button>
        </div>

        {/* Live Speech Feedback & Transcript */}
        <div className="min-h-[56px] flex items-center justify-center px-4 text-center w-full max-w-lg mt-4">
          {voice.voiceState === 'listening' || voice.voiceState === 'processing' ? (
            <div className="glass-panel-elevated px-5 py-2.5 rounded-2xl flex items-center gap-2.5 shadow-sm border border-primary-200/60 animate-fade-in">
              <span className="w-2.5 h-2.5 rounded-full bg-primary-500 animate-ping" />
              <p className="text-sm font-semibold text-primary-950 font-display">
                {displayedTranscript ? `"${displayedTranscript}"` : "Listening to your voice..."}
              </p>
            </div>
          ) : voice.voiceState === 'success' && voice.transcript ? (
            <div className="glass-panel px-5 py-2 rounded-2xl flex items-center gap-2 text-emerald-700 border border-emerald-200/60 shadow-sm animate-fade-in">
              <span className="text-emerald-500 font-bold text-base">✓</span>
              <p className="text-sm font-bold">Executed: "{voice.transcript}"</p>
            </div>
          ) : voice.voiceState === 'error' && voice.error ? (
            <div className="glass-panel px-5 py-2 rounded-2xl text-rose-600 border border-rose-200/60 shadow-sm animate-fade-in text-xs font-semibold">
              {voice.error}
            </div>
          ) : (
            <p className="text-xs font-semibold text-neutral-600 tracking-wide uppercase">
              Tap the orb to speak anytime
            </p>
          )}
        </div>

        {/* Quick Suggestion Command Chips */}
        <div className="mt-4 w-full max-w-xl">
          <p className="text-[11px] font-bold text-neutral-600 uppercase tracking-wider mb-2.5 text-center">
            Try saying or clicking:
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 px-2">
            {quickPrompts.map((chip, idx) => {
              const Icon = chip.icon;
              return (
                <button
                  key={idx}
                  onClick={() => handleChipClick(chip.cmd)}
                  className="chip-btn px-3.5 py-1.5 rounded-xl text-xs font-semibold text-neutral-700 hover:text-primary-700 flex items-center gap-2 active:scale-95 transition-all"
                >
                  <span className={`w-5 h-5 rounded-md flex items-center justify-center ${chip.color}`}>
                    <Icon size={12} strokeWidth={2.5} />
                  </span>
                  <span>{chip.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Manual Command Input Box */}
        <form onSubmit={handleSubmit} className="mt-6 relative w-full max-w-md">
          <div className="relative flex items-center">
            <input
              type="text"
              placeholder="Or type a command, e.g. 'Add 2 doodh'..."
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              className="w-full glass-panel-elevated rounded-2xl py-3.5 pl-5 pr-14 text-sm font-medium text-neutral-900 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-primary-500/40 shadow-sm transition-all border border-slate-200/90"
            />
            <button
              type="submit"
              disabled={!textInput.trim()}
              className="absolute right-2 top-2 bottom-2 px-3 rounded-xl flex items-center justify-center text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-40 disabled:hover:bg-primary-600 transition-all shadow-sm active:scale-95"
              aria-label="Submit command"
            >
              <ArrowRight size={16} strokeWidth={2.5} />
            </button>
          </div>
        </form>

        {/* AI Highlights Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full max-w-2xl mt-8">
          <div className="glass-panel p-3 rounded-2xl flex items-center gap-2.5 border border-white/60">
            <div className="w-8 h-8 rounded-xl bg-primary-100 text-primary-600 flex items-center justify-center flex-shrink-0">
              <Mic size={16} strokeWidth={2.5} />
            </div>
            <div>
              <p className="text-[11px] font-bold text-neutral-900 leading-tight">Bilingual Voice</p>
              <p className="text-[10px] text-neutral-600">English & Hindi</p>
            </div>
          </div>

          <div className="glass-panel p-3 rounded-2xl flex items-center gap-2.5 border border-white/60">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0">
              <Zap size={16} strokeWidth={2.5} />
            </div>
            <div>
              <p className="text-[11px] font-bold text-neutral-900 leading-tight">1-Tap Optimize</p>
              <p className="text-[10px] text-neutral-600">Save money</p>
            </div>
          </div>

          <div className="glass-panel p-3 rounded-2xl flex items-center gap-2.5 border border-white/60">
            <div className="w-8 h-8 rounded-xl bg-cyan-100 text-cyan-600 flex items-center justify-center flex-shrink-0">
              <Sparkles size={16} strokeWidth={2.5} />
            </div>
            <div>
              <p className="text-[11px] font-bold text-neutral-900 leading-tight">Smart Recipes</p>
              <p className="text-[10px] text-neutral-600">Auto ingredients</p>
            </div>
          </div>

          <div className="glass-panel p-3 rounded-2xl flex items-center gap-2.5 border border-white/60">
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center flex-shrink-0">
              <ShieldCheck size={16} strokeWidth={2.5} />
            </div>
            <div>
              <p className="text-[11px] font-bold text-neutral-900 leading-tight">Budget Guard</p>
              <p className="text-[10px] text-neutral-600">Real-time alerts</p>
            </div>
          </div>
        </div>

      </div>

      {/* For You / Recommended Products Section */}
      <section className="w-full mt-4 glass-panel-elevated rounded-3xl p-6 md:p-7 shadow-glass border border-white/80 animate-slide-up">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-400 to-primary-500 text-white flex items-center justify-center shadow-sm">
              <Sparkles size={18} strokeWidth={2.5} />
            </div>
            <div>
              <h2 className="text-lg md:text-xl font-display font-bold text-neutral-900 tracking-tight leading-tight">
                Recommended For You
              </h2>
              <p className="text-xs font-medium text-neutral-500">
                AI suggestions based on your taste and frequent items
              </p>
            </div>
          </div>
          <button
            onClick={() => navigate('/discover')}
            className="text-xs font-bold text-primary-700 hover:text-primary-900 transition-colors flex items-center gap-1 uppercase tracking-wider px-3 py-1.5 rounded-xl hover:bg-primary-50 active:scale-95"
          >
            <span>Explore All</span>
            <ArrowRight size={14} />
          </button>
        </div>

        {isLoading || recommendations.length === 0 ? (
          /* Skeleton Loading Placeholders */
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="rounded-2xl overflow-hidden glass-panel border border-white/60 animate-pulse">
                <div className="w-full h-36 bg-gradient-to-br from-neutral-200/80 to-neutral-100/80" />
                <div className="p-3 space-y-2">
                  <div className="h-3 bg-neutral-200/80 rounded-full w-3/4" />
                  <div className="h-2.5 bg-neutral-200/60 rounded-full w-1/2" />
                  <div className="flex justify-between items-center pt-1">
                    <div className="h-4 bg-neutral-200/80 rounded-full w-16" />
                    <div className="h-7 w-7 bg-neutral-200/80 rounded-lg" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {recommendations.map(({ product, reason }) => (
              <ProductCard key={product.id} product={product} reason={reason} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
