import { useCallback, useEffect, useRef, useState } from 'react';
import { BibleVerse } from '../types/bible';

export type SpeechStatus = 'idle' | 'playing' | 'paused';

function pickSpanishVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (!voices.length) return null;
  const preferredLangs = ['es-419', 'es-MX', 'es-CO', 'es-AR', 'es-CL', 'es-US', 'es-ES'];
  for (const lang of preferredLangs) {
    const match = voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase());
    if (match) return match;
  }
  return voices.find((v) => v.lang.toLowerCase().startsWith('es')) || null;
}

export function useSpeechReader() {
  const [supported] = useState<boolean>(
    () => typeof window !== 'undefined' && 'speechSynthesis' in window
  );
  const [status, setStatus] = useState<SpeechStatus>('idle');
  const [activeVerseNumber, setActiveVerseNumber] = useState<number | null>(null);
  const [rate, setRate] = useState<number>(1);

  const versesRef = useRef<BibleVerse[]>([]);
  const indexRef = useRef<number>(0);
  const rateRef = useRef<number>(1);
  const sessionRef = useRef<number>(0);

  useEffect(() => {
    rateRef.current = rate;
  }, [rate]);

  const stop = useCallback(() => {
    sessionRef.current += 1;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setStatus('idle');
    setActiveVerseNumber(null);
  }, []);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakAt = useCallback((idx: number, sessionId: number) => {
    if (!supported || sessionId !== sessionRef.current) return;
    const list = versesRef.current;
    if (idx >= list.length) {
      setStatus('idle');
      setActiveVerseNumber(null);
      return;
    }

    const verse = list[idx];
    indexRef.current = idx;
    setActiveVerseNumber(verse.versiculo);

    const utterance = new SpeechSynthesisUtterance(verse.texto);
    utterance.lang = 'es-419';
    utterance.rate = rateRef.current;

    const voices = window.speechSynthesis.getVoices();
    const spanishVoice = pickSpanishVoice(voices);
    if (spanishVoice) {
      utterance.voice = spanishVoice;
      utterance.lang = spanishVoice.lang;
    }

    utterance.onend = () => {
      if (sessionId !== sessionRef.current) return;
      speakAt(idx + 1, sessionId);
    };

    utterance.onerror = () => {
      if (sessionId !== sessionRef.current) return;
      setStatus('idle');
      setActiveVerseNumber(null);
    };

    window.speechSynthesis.speak(utterance);
  }, [supported]);

  const playVerses = useCallback(
    (verses: BibleVerse[], startFromVerse?: number) => {
      if (!supported || verses.length === 0) return;
      window.speechSynthesis.cancel();
      sessionRef.current += 1;
      const mySession = sessionRef.current;
      versesRef.current = verses;

      let startIdx = 0;
      if (startFromVerse !== undefined) {
        const found = verses.findIndex((v) => v.versiculo === startFromVerse);
        if (found >= 0) startIdx = found;
      }

      setStatus('playing');
      speakAt(startIdx, mySession);
    },
    [supported, speakAt]
  );

  const pause = useCallback(() => {
    if (!supported || status !== 'playing') return;
    window.speechSynthesis.pause();
    setStatus('paused');
  }, [supported, status]);

  const resume = useCallback(() => {
    if (!supported || status !== 'paused') return;
    window.speechSynthesis.resume();
    setStatus('playing');
  }, [supported, status]);

  const changeRate = useCallback(
    (nextRate: number) => {
      setRate(nextRate);
      rateRef.current = nextRate;
      if (status === 'playing' && versesRef.current.length > 0) {
        // Restart current verse smoothly at the new speed
        const currentIdx = indexRef.current;
        window.speechSynthesis.cancel();
        sessionRef.current += 1;
        speakAt(currentIdx, sessionRef.current);
      }
    },
    [status, speakAt]
  );

  return {
    supported,
    status,
    activeVerseNumber,
    rate,
    playVerses,
    pause,
    resume,
    stop,
    changeRate,
  };
}
