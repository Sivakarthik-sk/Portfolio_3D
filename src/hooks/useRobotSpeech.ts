import { useCallback, useEffect } from 'react';
import { useSceneStore, type LanguageCode } from '../store/useSceneStore';

interface RankedVoice {
  voice: SpeechSynthesisVoice;
  score: number;
}

function rankVoice(v: SpeechSynthesisVoice, lang: LanguageCode): number {
  const name = v.name.toLowerCase();
  const vLang = v.lang.toLowerCase();

  if (lang === 'ta') {
    if (!vLang.startsWith('ta') && !name.includes('tamil') && !name.includes('தமிழ்')) {
      return -1;
    }
    let score = 20;
    if (name.includes('pallavi') || name.includes('valluvar')) score += 60;
    if (name.includes('natural')) score += 45;
    if (name.includes('online')) score += 35;
    if (name.includes('google')) score += 30;
    if (vLang === 'ta-in') score += 15;
    return score;
  }

  // English (prefer natural Indian English & premium neural voices over David/Zira)
  if (!vLang.startsWith('en')) return -1;
  let score = 20;
  if (name.includes('neerja') || name.includes('prabhat')) score += 75;
  if (name.includes('aria') || name.includes('jenny') || name.includes('guy')) score += 60;
  if (name.includes('natural')) score += 55;
  if (name.includes('online') || name.includes('neural')) score += 45;
  if (name.includes('google')) score += 40;
  if (name.includes('samantha') || name.includes('daniel')) score += 35;
  if (vLang === 'en-in') score += 22;
  if (vLang === 'en-gb' || vLang === 'en-us') score += 10;
  if (name.includes('david') || name.includes('zira')) score -= 15;
  return score;
}

async function loadVoicesAsync(timeoutMs = 700): Promise<SpeechSynthesisVoice[]> {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const existing = window.speechSynthesis.getVoices();
  if (existing.length > 0) return existing;

  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.speechSynthesis.removeEventListener('voiceschanged', finish);
      resolve(window.speechSynthesis.getVoices());
    };
    window.speechSynthesis.addEventListener('voiceschanged', finish);
    window.setTimeout(finish, timeoutMs);
  });
}

function pickBestVoice(
  voices: SpeechSynthesisVoice[],
  lang: LanguageCode,
): SpeechSynthesisVoice | null {
  const ranked: RankedVoice[] = [];
  for (const v of voices) {
    const score = rankVoice(v, lang);
    if (score >= 0) ranked.push({ voice: v, score });
  }
  ranked.sort((a, b) => b.score - a.score);
  return ranked[0]?.voice ?? null;
}

function splitIntoNaturalClauses(text: string): string[] {
  const clean = text.replace(/[*_`#]/g, '').replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const sentences = clean
    .split(/(?<=[.!?।])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  // Sub-split very long clauses on commas for breathing pauses
  const chunks: string[] = [];
  for (const sentence of sentences) {
    if (sentence.length > 135 && sentence.includes(', ')) {
      const parts = sentence.split(/,\s+/);
      let acc = '';
      for (const p of parts) {
        if ((acc + ', ' + p).length > 110 && acc) {
          chunks.push(acc);
          acc = p;
        } else {
          acc = acc ? `${acc}, ${p}` : p;
        }
      }
      if (acc) chunks.push(acc);
    } else {
      chunks.push(sentence);
    }
  }
  return chunks;
}

// Module-level audio/speech state so multiple components share clean cancellation
let activeSessionId = 0;
let captionFadeTimer: number | undefined;
let pauseBetweenTimer: number | undefined;
let safetySpeechTimer: number | undefined;
let chromeKeepAliveTimer: number | undefined;
let envelopeRafId: number | undefined;

let activeAudioEl: HTMLAudioElement | null = null;
let speechAudioCtx: AudioContext | null = null;
let speechAnalyser: AnalyserNode | null = null;
let speechSourceMap = new WeakMap<HTMLAudioElement, MediaElementAudioSourceNode>();

function clearAllSpeechTimers() {
  if (captionFadeTimer !== undefined) {
    window.clearTimeout(captionFadeTimer);
    captionFadeTimer = undefined;
  }
  if (pauseBetweenTimer !== undefined) {
    window.clearTimeout(pauseBetweenTimer);
    pauseBetweenTimer = undefined;
  }
  if (safetySpeechTimer !== undefined) {
    window.clearTimeout(safetySpeechTimer);
    safetySpeechTimer = undefined;
  }
  if (chromeKeepAliveTimer !== undefined) {
    window.clearInterval(chromeKeepAliveTimer);
    chromeKeepAliveTimer = undefined;
  }
  if (envelopeRafId !== undefined) {
    cancelAnimationFrame(envelopeRafId);
    envelopeRafId = undefined;
  }
}

export function stopRobotSpeech(keepCaptionBriefly = false) {
  activeSessionId++;
  clearAllSpeechTimers();

  if (activeAudioEl) {
    activeAudioEl.pause();
    activeAudioEl.currentTime = 0;
    activeAudioEl = null;
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }

  const store = useSceneStore.getState();
  store.setSpeechPulse(0);
  store.setAudioLevel(0);
  store.setSpeaking(false);

  if (keepCaptionBriefly && store.captionText) {
    captionFadeTimer = window.setTimeout(() => {
      useSceneStore.getState().setCaptionText(null);
    }, 1500);
  } else if (!keepCaptionBriefly) {
    store.setCaptionText(null);
  }
}

async function tryAudioClipPlayback(
  url: string,
  sessionId: number,
  caption: string,
): Promise<boolean> {
  try {
    const headRes = await fetch(url, { method: 'HEAD' });
    const ct = headRes.headers.get('content-type') ?? '';
    if (!headRes.ok || !ct.startsWith('audio/')) {
      return false;
    }

    if (sessionId !== activeSessionId) return true;
    const audio = new Audio(url);
    audio.crossOrigin = 'anonymous';
    activeAudioEl = audio;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;

    if (AudioCtx) {
      if (!speechAudioCtx) {
        speechAudioCtx = new AudioCtx();
      }
      if (speechAudioCtx.state === 'suspended') {
        await speechAudioCtx.resume();
      }
      if (!speechAnalyser) {
        speechAnalyser = speechAudioCtx.createAnalyser();
        speechAnalyser.fftSize = 64;
        speechAnalyser.connect(speechAudioCtx.destination);
      }
      let src = speechSourceMap.get(audio);
      if (!src) {
        src = speechAudioCtx.createMediaElementSource(audio);
        speechSourceMap.set(audio, src);
      }
      src.connect(speechAnalyser);
    }

    const freqData = speechAnalyser
      ? new Uint8Array(speechAnalyser.frequencyBinCount)
      : null;

    const store = useSceneStore.getState();
    store.setCaptionText(caption);
    store.setSpeaking(true);

    const pumpFft = () => {
      if (sessionId !== activeSessionId || audio.paused || audio.ended) return;
      if (speechAnalyser && freqData) {
        speechAnalyser.getByteFrequencyData(freqData);
        let sum = 0;
        const bins = Math.min(14, freqData.length);
        for (let i = 0; i < bins; i++) sum += freqData[i];
        const norm = Math.min(1, sum / (bins * 165));
        useSceneStore.getState().setAudioLevel(norm);
        useSceneStore.getState().setSpeechPulse(norm);
      }
      envelopeRafId = requestAnimationFrame(pumpFft);
    };

    audio.onended = () => {
      if (sessionId === activeSessionId) {
        stopRobotSpeech(true);
      }
    };
    audio.onerror = () => {
      if (sessionId === activeSessionId) {
        stopRobotSpeech(false);
      }
    };

    await audio.play();
    envelopeRafId = requestAnimationFrame(pumpFft);
    return true;
  } catch {
    return false;
  }
}

async function tryServerNeuralTts(
  text: string,
  lang: LanguageCode,
  sessionId: number,
  caption: string,
): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 3500);
    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({ text, language: lang }),
    });
    window.clearTimeout(timer);

    const ct = res.headers.get('content-type') ?? '';
    if (!res.ok || !ct.startsWith('audio/')) {
      return false;
    }

    const blob = await res.blob();
    if (sessionId !== activeSessionId) return true;
    const blobUrl = URL.createObjectURL(blob);
    const audio = new Audio(blobUrl);
    activeAudioEl = audio;

    const store = useSceneStore.getState();
    store.setCaptionText(caption);
    store.setSpeaking(true);

    audio.onended = () => {
      URL.revokeObjectURL(blobUrl);
      if (sessionId === activeSessionId) {
        stopRobotSpeech(true);
      }
    };
    audio.onerror = () => {
      URL.revokeObjectURL(blobUrl);
      if (sessionId === activeSessionId) {
        stopRobotSpeech(false);
      }
    };

    // Smooth synthetic envelope if audio element plays blob
    const tickBlob = () => {
      if (sessionId !== activeSessionId || audio.paused || audio.ended) return;
      const t = performance.now() * 0.008;
      const level = 0.45 + Math.abs(Math.sin(t) * Math.cos(t * 0.6)) * 0.5;
      useSceneStore.getState().setAudioLevel(level);
      useSceneStore.getState().setSpeechPulse(level);
      envelopeRafId = requestAnimationFrame(tickBlob);
    };

    await audio.play();
    envelopeRafId = requestAnimationFrame(tickBlob);
    return true;
  } catch {
    return false;
  }
}

export interface SpeakOptions {
  language?: LanguageCode;
  isIntro?: boolean;
  caption?: string;
}

export async function speakRobotText(text: string, options: SpeakOptions = {}) {
  const store = useSceneStore.getState();
  const lang = options.language ?? store.language;
  const caption = options.caption ?? text;

  stopRobotSpeech(false);
  const sessionId = activeSessionId;

  if (!text.trim()) return;

  // Always show live synchronized caption even when muted
  store.setCaptionText(caption);

  if (store.isMuted) {
    captionFadeTimer = window.setTimeout(() => {
      if (sessionId === activeSessionId) {
        useSceneStore.getState().setCaptionText(null);
      }
    }, 4200);
    return;
  }

  // Tier 1: Drop-in pre-recorded studio intro audio clips (/audio/intro-en.mp3 or intro-ta.mp3)
  if (options.isIntro) {
    const clipUrl = lang === 'ta' ? '/audio/intro-ta.mp3' : '/audio/intro-en.mp3';
    const playedClip = await tryAudioClipPlayback(clipUrl, sessionId, caption);
    if (playedClip || sessionId !== activeSessionId) return;
  }

  // Tier 2: Optional Vercel Server-Side Neural TTS (/api/tts)
  const playedServerTts = await tryServerNeuralTts(text, lang, sessionId, caption);
  if (playedServerTts || sessionId !== activeSessionId) return;

  // Tier 3: Smart Ranked Browser Neural Voice Engine
  const hasSpeechApi =
    typeof window !== 'undefined' && 'speechSynthesis' in window;
  if (!hasSpeechApi) {
    store.setSpeaking(true);
    store.setAudioLevel(0.65);
    store.setSpeechPulse(0.65);
    safetySpeechTimer = window.setTimeout(() => {
      if (sessionId === activeSessionId) stopRobotSpeech(true);
    }, Math.min(5000, Math.max(1800, text.length * 42)));
    return;
  }

  const voices = await loadVoicesAsync(650);
  if (sessionId !== activeSessionId) return;

  const selectedVoice = pickBestVoice(voices, lang);

  // If Tamil selected but browser has zero Tamil TTS voices installed, notify cleanly
  if (lang === 'ta' && !selectedVoice) {
    store.setTtsNotice(
      'Tamil voice pack unavailable on this browser — displaying Tamil text',
    );
    // Run a subtle visual-only speaking pulse while caption stays readable
    store.setSpeaking(true);
    const tickSilentTa = () => {
      if (sessionId !== activeSessionId) return;
      const t = performance.now() * 0.007;
      const lvl = 0.35 + Math.abs(Math.sin(t)) * 0.45;
      useSceneStore.getState().setAudioLevel(lvl);
      useSceneStore.getState().setSpeechPulse(lvl);
      envelopeRafId = requestAnimationFrame(tickSilentTa);
    };
    envelopeRafId = requestAnimationFrame(tickSilentTa);
    safetySpeechTimer = window.setTimeout(() => {
      if (sessionId === activeSessionId) stopRobotSpeech(true);
    }, Math.min(5500, Math.max(2400, text.length * 45)));
    return;
  }

  store.setTtsNotice(null);
  const chunks = splitIntoNaturalClauses(text);
  if (chunks.length === 0) return;

  store.setSpeaking(true);
  store.setAudioLevel(0.55);
  store.setSpeechPulse(0.75);

  const decayLoop = () => {
    if (sessionId !== activeSessionId) return;
    const s = useSceneStore.getState();
    if (s.isSpeaking) {
      const nextPulse = Math.max(0.24, s.transient.speechPulse * 0.91);
      const t = performance.now() * 0.009;
      const blended = Math.min(
        1,
        nextPulse * 0.65 + (0.28 + Math.abs(Math.sin(t)) * 0.25) * 0.35,
      );
      s.setSpeechPulse(nextPulse);
      s.setAudioLevel(blended);
      envelopeRafId = requestAnimationFrame(decayLoop);
    }
  };
  envelopeRafId = requestAnimationFrame(decayLoop);

  // Chrome long-speech freeze keep-alive guard
  chromeKeepAliveTimer = window.setInterval(() => {
    if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
      window.speechSynthesis.pause();
      window.speechSynthesis.resume();
    }
  }, 9000);

  let chunkIdx = 0;

  const speakNextChunk = () => {
    if (sessionId !== activeSessionId) return;
    if (chunkIdx >= chunks.length) {
      stopRobotSpeech(true);
      return;
    }

    const chunkText = chunks[chunkIdx++];
    const utterance = new SpeechSynthesisUtterance(chunkText);
    utterance.lang = lang === 'ta' ? 'ta-IN' : 'en-IN';
    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }
    utterance.rate = lang === 'ta' ? 0.94 : 0.98;
    utterance.pitch = 1.01;

    let started = false;
    const chunkTimeout = window.setTimeout(() => {
      if (sessionId === activeSessionId && !started) {
        stopRobotSpeech(true);
      }
    }, Math.max(3200, chunkText.length * 95));

    utterance.onstart = () => {
      started = true;
      useSceneStore.getState().setSpeechPulse(0.85);
    };

    utterance.onboundary = () => {
      useSceneStore.getState().setSpeechPulse(1.0);
      useSceneStore.getState().setAudioLevel(0.95);
    };

    utterance.onend = () => {
      window.clearTimeout(chunkTimeout);
      if (sessionId !== activeSessionId) return;
      if (chunkIdx < chunks.length) {
        pauseBetweenTimer = window.setTimeout(speakNextChunk, 140);
      } else {
        stopRobotSpeech(true);
      }
    };

    utterance.onerror = () => {
      window.clearTimeout(chunkTimeout);
      if (sessionId === activeSessionId) {
        stopRobotSpeech(true);
      }
    };

    window.speechSynthesis.speak(utterance);
  };

  window.speechSynthesis.cancel();
  speakNextChunk();
}

export function useRobotSpeech() {
  const isSpeaking = useSceneStore((s) => s.isSpeaking);
  const isMuted = useSceneStore((s) => s.isMuted);

  useEffect(() => {
    if (isMuted && isSpeaking) {
      stopRobotSpeech(false);
    }
  }, [isMuted, isSpeaking]);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
  }, []);

  const speak = useCallback((text: string, options?: SpeakOptions) => {
    void speakRobotText(text, options);
  }, []);

  const stop = useCallback(() => {
    stopRobotSpeech(false);
  }, []);

  return { speak, stop, isSpeaking, isMuted };
}
