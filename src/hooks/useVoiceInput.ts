import { useCallback, useEffect, useRef, useState } from 'react';
import { useSceneStore } from '../store/useSceneStore';

type RecognitionState = 'idle' | 'starting' | 'listening' | 'stopping';

interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionResultEvent) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
}

interface SpeechRecognitionResultEvent {
  resultIndex: number;
  results: ArrayLike<{
    isFinal: boolean;
    0: { transcript: string };
  }>;
}

function getSpeechRecognitionCtor():
  | (new () => BrowserSpeechRecognition)
  | undefined {
  if (typeof window === 'undefined') return undefined;
  const win = window as unknown as {
    SpeechRecognition?: new () => BrowserSpeechRecognition;
    webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition;
}

function mapRecognitionError(code: string | undefined, isTamil: boolean): string {
  switch (code) {
    case 'not-allowed':
    case 'service-not-allowed':
      return isTamil
        ? 'மைக்ரோஃபோன் அனுமதி மறுக்கப்பட்டது — browser settings-ல் அனுமதி அளிக்கவும்.'
        : 'Microphone access blocked — allow mic permission in browser settings.';
    case 'audio-capture':
      return isTamil
        ? 'மைக்ரோஃபோன் கருவி கண்டறியப்படவில்லை.'
        : 'No microphone hardware detected.';
    case 'no-speech':
      return isTamil
        ? 'குரல் எதுவும் கேட்கவில்லை — மீண்டும் முயற்சிக்கவும்.'
        : 'No speech detected — tap the mic and speak clearly.';
    case 'network':
      return isTamil
        ? 'குரல் அங்கீகார நெட்வொர்க் பிழை.'
        : 'Speech recognition network error — check connection.';
    case 'aborted':
      return '';
    default:
      return isTamil
        ? 'குரல் உள்ளீட்டில் பிழை ஏற்பட்டது.'
        : 'Voice input could not start — try typing instead.';
  }
}

interface UseVoiceInputOptions {
  onInterim: (transcript: string) => void;
  onFinal: (transcript: string) => void;
}

export function useVoiceInput({ onInterim, onFinal }: UseVoiceInputOptions) {
  const language = useSceneStore((s) => s.language);
  const isListening = useSceneStore((s) => s.isListening);
  const setListening = useSceneStore((s) => s.setListening);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const stateRef = useRef<RecognitionState>('idle');
  const recRef = useRef<BrowserSpeechRecognition | null>(null);
  const silenceTimerRef = useRef<number | undefined>(undefined);
  const finalBufferRef = useRef('');

  const isSupported = Boolean(getSpeechRecognitionCtor());

  const clearSilenceTimer = () => {
    if (silenceTimerRef.current !== undefined) {
      window.clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = undefined;
    }
  };

  const stopListening = useCallback(() => {
    clearSilenceTimer();
    if (stateRef.current === 'idle' || stateRef.current === 'stopping') return;
    stateRef.current = 'stopping';
    try {
      recRef.current?.stop();
    } catch {
      stateRef.current = 'idle';
      setListening(false);
    }
  }, [setListening]);

  const startListening = useCallback(() => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setErrorMsg('Voice input works in Chrome / Edge / Safari.');
      return;
    }

    if (stateRef.current === 'listening' || stateRef.current === 'starting') {
      stopListening();
      return;
    }

    setErrorMsg(null);
    finalBufferRef.current = '';
    stateRef.current = 'starting';

    try {
      const rec = new Ctor();
      rec.lang = language === 'ta' ? 'ta-IN' : 'en-IN';
      rec.continuous = false;
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      recRef.current = rec;

      const resetSilenceGuard = () => {
        clearSilenceTimer();
        silenceTimerRef.current = window.setTimeout(() => {
          stopListening();
        }, 8000);
      };

      rec.onstart = () => {
        stateRef.current = 'listening';
        setListening(true);
        resetSilenceGuard();
      };

      rec.onresult = (event) => {
        resetSilenceGuard();
        let combined = '';
        for (let i = 0; i < event.results.length; i++) {
          combined += event.results[i][0]?.transcript ?? '';
        }
        const cleaned = combined.trim();
        finalBufferRef.current = cleaned;
        onInterim(cleaned);
      };

      rec.onerror = (event) => {
        clearSilenceTimer();
        const msg = mapRecognitionError(event.error, language === 'ta');
        if (msg) setErrorMsg(msg);
        stateRef.current = 'idle';
        setListening(false);
      };

      rec.onend = () => {
        clearSilenceTimer();
        stateRef.current = 'idle';
        setListening(false);
        const finalTranscript = finalBufferRef.current.trim();
        if (finalTranscript) {
          onFinal(finalTranscript);
        }
      };

      rec.start();
    } catch {
      clearSilenceTimer();
      stateRef.current = 'idle';
      setListening(false);
      setErrorMsg(
        language === 'ta'
          ? 'மைக்ரோஃபோன் தொடங்க முடியவில்லை.'
          : 'Could not initialize microphone.',
      );
    }
  }, [language, onFinal, onInterim, setListening, stopListening]);

  useEffect(() => {
    return () => {
      clearSilenceTimer();
      try {
        recRef.current?.abort();
      } catch {
        // Ignore cleanup errors
      }
      stateRef.current = 'idle';
      useSceneStore.getState().setListening(false);
    };
  }, []);

  return {
    isSupported,
    isListening,
    errorMsg,
    clearError: () => setErrorMsg(null),
    startListening,
    stopListening,
  };
}
