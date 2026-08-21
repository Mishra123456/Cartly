import { Mic, MicOff, Loader2 } from 'lucide-react';
import { clsx } from 'clsx';

interface Props {
  isListening: boolean;
  onStart: () => void;
  onStop: () => void;
  error?: string | null;
  supported?: boolean;
}

export default function VoiceButton({ isListening, onStart, onStop, error, supported = true }: Props) {
  if (!supported) {
    return (
      <div className="flex flex-col items-center space-y-2 p-6 bg-red-50 border border-red-200 text-red-700 text-sm w-full max-w-sm rounded-lg">
        <MicOff size={24} />
        <p className="font-medium text-center">Voice input isn't supported here.</p>
        <p className="text-xs text-center">Please use the text search below.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center space-y-4">
      <button
        onClick={isListening ? onStop : onStart}
        className={clsx(
          "relative flex items-center justify-center w-24 h-24 rounded-full transition-all duration-300",
          isListening 
            ? "bg-gradient-subtle text-white shadow-float animate-gentle-pulse" 
            : "bg-white text-neutral-800 border border-neutral-200 hover:border-primary-400 hover:text-primary-600 shadow-soft hover:shadow-float hover:-translate-y-1"
        )}
      >
        {isListening ? <Loader2 size={32} className="animate-spin" /> : <Mic size={32} />}
      </button>
      
      <div className="text-center h-8 flex flex-col justify-center">
        {error ? (
          <p className="text-red-600 text-sm font-medium">{error}</p>
        ) : isListening ? (
          <p className="text-neutral-900 text-sm font-medium">Listening...</p>
        ) : (
          <p className="text-neutral-500 text-sm">Tap to speak</p>
        )}
      </div>
    </div>
  );
}
