import { useCallback, useEffect, useRef, useState } from 'react';

// Voice typing with the browser's speech recognition (Chrome, Edge, Safari).
// It needs a secure page (https or localhost); elsewhere the device keyboard's
// own microphone key still works, so the screen points to that instead.

interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
}
type RecognitionCtor = new () => Recognition;

function recognitionCtor(): RecognitionCtor | undefined {
  if (typeof window === 'undefined') return undefined;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

export type DictationState = 'off' | 'listening' | 'blocked' | 'unsupported';

/**
 * Speech becomes text. `onText` gets each finished phrase; `interim` is the phrase
 * still being heard, for showing live.
 */
export function useDictation(onText: (text: string) => void) {
  const supported = !!recognitionCtor() && typeof window !== 'undefined' && window.isSecureContext;
  const [state, setState] = useState<DictationState>(supported ? 'off' : 'unsupported');
  const [interim, setInterim] = useState('');
  const rec = useRef<Recognition | null>(null);
  const onTextRef = useRef(onText);
  onTextRef.current = onText;

  const stop = useCallback(() => {
    rec.current?.stop();
  }, []);

  const start = useCallback(() => {
    const Ctor = recognitionCtor();
    if (!Ctor || !supported) return;
    rec.current?.abort();
    const r = new Ctor();
    r.lang = 'en-US';
    r.continuous = true;
    r.interimResults = true;
    r.onresult = (e) => {
      let live = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        const text = res[0]?.transcript ?? '';
        if (res.isFinal) onTextRef.current(text.trim());
        else live += text;
      }
      setInterim(live.trim());
    };
    r.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') setState('blocked');
    };
    r.onend = () => {
      setInterim('');
      setState((s) => (s === 'listening' ? 'off' : s));
      rec.current = null;
    };
    rec.current = r;
    try {
      r.start();
      setState('listening');
    } catch {
      setState('blocked');
    }
  }, [supported]);

  useEffect(() => () => rec.current?.abort(), []);

  return { state, interim, start, stop };
}
