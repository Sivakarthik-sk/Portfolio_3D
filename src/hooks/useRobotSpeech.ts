import { useCallback, useEffect } from 'react';
import { useSceneStore } from '../store/useSceneStore';

const PREFERRED_VOICES = [
  'Google US English',
  'Google UK English Male',
  'Google UK English Female',
  'Samantha',
  'Daniel',
  'Microsoft Aria',
  'Microsoft Guy',
  'Microsoft Jenny',
];

function selectCleanEnglishVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return null;

  for (const preferred of PREFERRED_VOICES) {
    const match = voices.find((v) =>
      v.name.toLowerCase().includes(preferred.toLowerCase()),
    );
    if (match) return match;
  }

  return (
    voices.find((v) => v.lang.toLowerCase().startsWith('en-us')) ??
    voices.find((v) => v.lang.toLowerCase().startsWith('en')) ??
    voices[0]
  );
}

// Module-level timers so multiple hook consumers share clean cancellation
let fallbackTimerId: number | undefined;
let pulseDecayRafId: number | undefined;

function clearSpeechTimers() {
  if (fallbackTimerId !== undefined) {
    window.clearTimeout(fallbackTimerId);
    fallbackTimerId = undefined;
  }
  if (pulseDecayRafId !== undefined) {
    cancelAnimationFrame(pulseDecayRafId);
    pulseDecayRafId = undefined;
  }
}

export function stopRobotSpeech() {
  clearSpeechTimers();
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  const store = useSceneStore.getState();
  store.setSpeechPulse(0);
  store.setSpeaking(false);
}

export function speakRobotText(text: string) {
  const store = useSceneStore.getState();
  stopRobotSpeech();

  if (store.isMuted || !text.trim()) {
    return;
  }

  const cleanText = text.replace(/[*_`#]/g, '').trim();
  const hasSpeechApi =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  if (!hasSpeechApi) {
    // Visual equalizer cadence fallback when Web Speech API is unavailable
    store.setSpeaking(true);
    store.setSpeechPulse(0.8);
    fallbackTimerId = window.setTimeout(() => {
      stopRobotSpeech();
    }, Math.min(4500, Math.max(1600, cleanText.length * 42)));
    return;
  }

  const utterance = new SpeechSynthesisUtterance(cleanText);
  const voice = selectCleanEnglishVoice();
  if (voice) {
    utterance.voice = voice;
  }
  utterance.rate = 1.04;
  utterance.pitch = 1.06;

  let started = false;

  utterance.onstart = () => {
    started = true;
    const s = useSceneStore.getState();
    s.setSpeaking(true);
    s.setSpeechPulse(0.85);
  };

  utterance.onboundary = () => {
    useSceneStore.getState().setSpeechPulse(1.0);
  };

  utterance.onend = () => {
    stopRobotSpeech();
  };

  utterance.onerror = () => {
    stopRobotSpeech();
  };

  // Smooth word-energy envelope decay loop while speaking
  const tickPulse = () => {
    const s = useSceneStore.getState();
    if (s.isSpeaking) {
      const next = Math.max(0.25, s.transient.speechPulse * 0.91);
      s.setSpeechPulse(next);
      pulseDecayRafId = requestAnimationFrame(tickPulse);
    }
  };

  store.setSpeaking(true);
  store.setSpeechPulse(0.75);
  pulseDecayRafId = requestAnimationFrame(tickPulse);

  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);

  // Failsafe in environments where SpeechSynthesis silently stalls (e.g. headless)
  const estimatedMs = Math.min(8500, Math.max(2200, cleanText.length * 55));
  fallbackTimerId = window.setTimeout(() => {
    if (!started || useSceneStore.getState().isSpeaking) {
      stopRobotSpeech();
    }
  }, estimatedMs + 600);
}

/**
 * Wrapper hook for Web Speech API synthesis + visor energy synchronization.
 */
export function useRobotSpeech() {
  const isSpeaking = useSceneStore((s) => s.isSpeaking);
  const isMuted = useSceneStore((s) => s.isMuted);

  useEffect(() => {
    if (isMuted && isSpeaking) {
      stopRobotSpeech();
    }
  }, [isMuted, isSpeaking]);

  useEffect(() => {
    // Prime voices list on browsers that populate asynchronously
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
    return () => {
      // Cancel cleanly on root unmount
    };
  }, []);

  const speak = useCallback((text: string) => {
    speakRobotText(text);
  }, []);

  const stop = useCallback(() => {
    stopRobotSpeech();
  }, []);

  return { speak, stop, isSpeaking, isMuted };
}
