import { useState, useEffect, useCallback, useRef } from 'react';
import { parseIntent } from '../utils/nlp';
import { NLPResult } from '../types';

export type VoiceState = 'idle' | 'listening' | 'processing' | 'success' | 'error';

export function useVoiceRecognition() {
  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<NLPResult | null>(null);
  const [supported, setSupported] = useState(true);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  // Check support on mount
  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) setSupported(false);
  }, []);

  const startListening = useCallback((lang: string = 'en-IN') => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setSupported(false); return; }

    // Clean up previous
    if (recognitionRef.current) {
      try { recognitionRef.current.abort(); } catch (_) {}
    }

    setError(null);
    setTranscript('');
    setInterimTranscript('');
    setResult(null);

    const rec = new SR();
    rec.continuous = false;
    rec.interimResults = true;
    rec.lang = lang;
    rec.maxAlternatives = 1;

    rec.onstart = () => setVoiceState('listening');

    rec.onresult = (event: SpeechRecognitionEvent) => {
      let interim = '';
      let final = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          final += t;
        } else {
          interim += t;
        }
      }
      if (final) setTranscript(final);
      setInterimTranscript(interim);
    };

    rec.onerror = (event: SpeechRecognitionErrorEvent) => {
      setVoiceState('error');
      const errMap: Record<string, string> = {
        'not-allowed': 'Microphone access was blocked. Enable it in browser settings.',
        'no-speech': 'No speech detected. Please try again.',
        'audio-capture': 'No microphone found. Check your device.',
        'network': 'Network error occurred. Check your connection.',
        'aborted': '',
      };
      const msg = errMap[event.error] || 'Voice recognition failed. Try typing instead.';
      if (msg) setError(msg);
      recognitionRef.current = null;
    };

    rec.onend = () => {
      recognitionRef.current = null;
      // If we were still listening (natural end), process
      setVoiceState(prev => prev === 'listening' ? 'processing' : prev);
    };

    recognitionRef.current = rec;
    try {
      rec.start();
    } catch (e) {
      setVoiceState('error');
      setError('Could not start voice recognition.');
    }
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch (_) {}
    }
  }, []);

  const processText = useCallback((text: string) => {
    if (!text.trim()) return;
    setTranscript(text);
    setVoiceState('processing');
    // Small delay so UI shows "processing" state
    setTimeout(() => {
      const nlpRes = parseIntent(text);
      setResult(nlpRes);
      setVoiceState(nlpRes.intent === 'UNKNOWN' ? 'error' : 'success');
    }, 300);
  }, []);

  // Auto-process transcript when recognition ends naturally
  useEffect(() => {
    if (voiceState === 'processing' && transcript && !result) {
      const nlpRes = parseIntent(transcript);
      setResult(nlpRes);
      setVoiceState(nlpRes.intent === 'UNKNOWN' ? 'error' : 'success');
    }
  }, [voiceState, transcript, result]);

  const reset = useCallback(() => {
    setVoiceState('idle');
    setTranscript('');
    setInterimTranscript('');
    setError(null);
    setResult(null);
  }, []);

  const clearResult = useCallback(() => setResult(null), []);

  return {
    voiceState,
    isListening: voiceState === 'listening',
    transcript,
    interimTranscript,
    error,
    result,
    supported,
    startListening,
    stopListening,
    processText,
    reset,
    clearResult,
  };
}
