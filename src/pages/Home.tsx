import { useState, useEffect, useMemo } from 'react';
import { useVoiceRecognition } from '../hooks/useVoiceRecognition';
import { useCommandExecutor } from '../hooks/useCommandExecutor';
import { useAudioAnalyser } from '../hooks/useAudioAnalyser';
import { useProductStore } from '../store/useProductStore';
import ProductCard from '../components/ProductCard';
import AudioVisualizer from '../components/AudioVisualizer';
import ToastStack from '../components/ToastStack';
import { useNavigate } from 'react-router-dom';
import { Mic, MicOff, Sparkles, ArrowRight } from 'lucide-react';
import { clsx } from 'clsx';

export default function Home() {
  const voice = useVoiceRecognition();
  const { execute, toasts, dismissToast } = useCommandExecutor();
  const { getRecommendations } = useProductStore();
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

  const displayedTranscript = voice.transcript || voice.interimTranscript;

  return (
    <div className="flex flex-col items-center w-full animate-fade-in pb-10">
      <ToastStack toasts={toasts} onDismiss={dismissToast} />

      <div className="flex flex-col items-center justify-center mb-10 relative w-full mt-6 min-h-[40vh]">
        <h2 className="text-4xl font-extrabold tracking-tight mb-2 text-center drop-shadow-sm text-gradient pb-1">{greeting}</h2>
        <p className="text-neutral-500 text-sm font-medium mb-12 text-center max-w-sm">Tap to speak, or type a command</p>

        <div className="relative group transition-transform duration-500 hover:scale-110 my-6">
          {voice.isListening && (
            <>
              <div className="absolute inset-0 -m-6 rounded-full border border-primary-400/30 animate-[spin_4s_linear_infinite]" />
              <AudioVisualizer levels={audioLevels} />
            </>
          )}

          <div className="absolute -inset-4 bg-primary-400/20 rounded-full blur-xl animate-float" style={{ animationDelay: '0s' }} />
          <div className="absolute -inset-4 bg-accent-400/20 rounded-full blur-xl animate-float" style={{ animationDelay: '2s' }} />

          <button
            onClick={() => voice.isListening ? voice.stopListening() : voice.startListening(language)}
            className={clsx(
              "relative z-10 w-28 h-28 rounded-full flex items-center justify-center transition-all duration-500 ease-out",
              voice.isListening
                ? "bg-gradient-to-tr from-primary-500 to-accent-500 animate-orb-pulse shadow-[0_0_40px_rgba(139,92,246,0.6)]"
                : "bg-gradient-to-tr from-neutral-800 to-neutral-900 text-white shadow-[0_20px_50px_-10px_rgba(0,0,0,0.3)] hover:scale-105 hover:shadow-[0_25px_60px_-12px_rgba(0,0,0,0.4)]"
            )}
            aria-label={voice.isListening ? "Stop listening" : "Start listening"}
          >
            {!voice.supported ? (
              <MicOff size={36} strokeWidth={1.5} />
            ) : (
              <Mic size={36} strokeWidth={voice.isListening ? 2.5 : 1.5} className={clsx(voice.isListening && "animate-pulse")} />
            )}
          </button>
        </div>

        <div className="mt-12 h-12 flex items-center justify-center px-6 text-center w-full max-w-md">
          {voice.voiceState === 'listening' || voice.voiceState === 'processing' ? (
            <p className="text-xl font-medium text-primary-900 drop-shadow-sm transition-all duration-300">
              {displayedTranscript ? `"${displayedTranscript}"` : "Listening..."}
            </p>
          ) : voice.voiceState === 'success' && voice.transcript ? (
            <p className="text-lg font-medium text-emerald-700 drop-shadow-sm transition-all">✓ Got it.</p>
          ) : voice.voiceState === 'error' && voice.error ? (
            <p className="text-sm font-medium text-red-600 bg-red-50/50 backdrop-blur-md px-4 py-2 rounded-xl transition-all">{voice.error}</p>
          ) : null}
        </div>

        <form onSubmit={handleSubmit} className={clsx(
          "mt-8 relative w-full max-w-sm transition-all duration-500",
          voice.isListening ? "opacity-0 translate-y-4 pointer-events-none" : "opacity-100 translate-y-0"
        )}>
          <input
            type="text"
            placeholder="Try 'Find apples' or 'Add 2 milk'"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            className="w-full glass-panel rounded-2xl py-3.5 px-5 pr-12 text-sm text-neutral-800 placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-primary-400 shadow-sm transition-all"
          />
          <button type="submit" className="absolute right-2 top-2 bottom-2 w-10 rounded-xl flex items-center justify-center text-primary-600 bg-white/50 hover:bg-white hover:shadow-sm transition-all">
            <ArrowRight size={18} strokeWidth={2.5} />
          </button>
        </form>
      </div>

      {recommendations.length > 0 && (
        <section className="w-full mt-auto glass-panel rounded-3xl p-6 shadow-glass animate-slide-up">
          <div className="flex justify-between items-center mb-5">
            <div className="flex items-center gap-2">
              <Sparkles size={20} className="text-accent-500" />
              <h3 className="text-lg font-bold text-neutral-800 tracking-tight">For You</h3>
            </div>
            <button onClick={() => navigate('/discover')} className="text-xs font-bold text-primary-600 hover:text-primary-800 transition-colors uppercase tracking-wider">Explore</button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {recommendations.map(({ product, reason }) => (
              <ProductCard key={product.id} product={product} reason={reason} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
