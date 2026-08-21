import { useEffect, useRef, useState, useCallback } from 'react';

export function useAudioAnalyser(isActive: boolean) {
  const [levels, setLevels] = useState<number[]>(new Array(32).fill(0));
  const animFrameRef = useRef<number>(0);
  const contextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const cleanup = useCallback(() => {
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    analyserRef.current?.disconnect();
    contextRef.current?.close().catch(() => {});
    streamRef.current?.getTracks().forEach(t => t.stop());
    contextRef.current = null;
    analyserRef.current = null;
    streamRef.current = null;
    setLevels(new Array(32).fill(0));
  }, []);

  useEffect(() => {
    if (!isActive) {
      cleanup();
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (cancelled) { stream.getTracks().forEach(t => t.stop()); return; }

        streamRef.current = stream;
        const ctx = new AudioContext();
        contextRef.current = ctx;

        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 64;
        analyser.smoothingTimeConstant = 0.7;
        source.connect(analyser);
        analyserRef.current = analyser;

        const dataArray = new Uint8Array(analyser.frequencyBinCount);

        const tick = () => {
          if (cancelled) return;
          analyser.getByteFrequencyData(dataArray);
          const normalized = Array.from(dataArray).map(v => v / 255);
          setLevels(normalized);
          animFrameRef.current = requestAnimationFrame(tick);
        };
        tick();
      } catch {
        // mic access denied or unavailable
      }
    })();

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [isActive, cleanup]);

  return levels;
}
