import { useEffect } from 'react';
import { useSceneStore } from '../store/useSceneStore';

/**
 * Procedural Scroll-Reactive Ambient Tech Synth (Web Audio API)
 * Zero copyright issues, zero external asset bloat, plus optional /audio/bg-music.mp3 drop-in.
 */
class AdaptiveTechSynth {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private padFilter: BiquadFilterNode | null = null;
  private arpFilter: BiquadFilterNode | null = null;
  private arpGain: GainNode | null = null;
  private shimmerGain: GainNode | null = null;
  private padOscs: OscillatorNode[] = [];
  private arpInterval: number | undefined;
  private modRafId: number | undefined;
  private customAudio: HTMLAudioElement | null = null;
  private isStarted = false;
  private currentTheme: 'dark' | 'light' = 'dark';
  private arpStep = 0;

  // Dark Mode: A minor9 atmospheric pad (A2, E3, B3, C#4 subtle)
  private readonly darkChord = [110.0, 164.81, 246.94, 277.18];
  // Light Mode: Warm lifted Fmaj9 / Amaj9 daylight pad
  private readonly lightChord = [130.81, 196.0, 293.66, 329.63];

  private readonly darkArp = [220.0, 261.63, 329.63, 392.0, 493.88, 329.63];
  private readonly lightArp = [261.63, 329.63, 392.0, 493.88, 587.33, 392.0];

  public async start() {
    if (this.isStarted) {
      if (this.ctx && this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
      if (this.customAudio && this.customAudio.paused) {
        void this.customAudio.play().catch(() => undefined);
      }
      return;
    }

    // Optional drop-in custom audio track (/public/audio/bg-music.mp3)
    try {
      const head = await fetch('/audio/bg-music.mp3', { method: 'HEAD' });
      const ct = head.headers.get('content-type') ?? '';
      if (head.ok && ct.startsWith('audio/')) {
        const el = new Audio('/audio/bg-music.mp3');
        el.loop = true;
        el.volume = useSceneStore.getState().musicVolume;
        this.customAudio = el;
        this.isStarted = true;
        await el.play();
        this.startModulationLoop();
        return;
      }
    } catch {
      // Proceed with procedural Web Audio synth
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    this.ctx = ctx;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.connect(ctx.destination);
    this.masterGain = masterGain;

    // Layer 1: Warm low-pass filtered pad bed
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.setValueAtTime(280, ctx.currentTime);
    padFilter.Q.setValueAtTime(0.7, ctx.currentTime);
    padFilter.connect(masterGain);
    this.padFilter = padFilter;

    const padSubGain = ctx.createGain();
    padSubGain.gain.setValueAtTime(0.26, ctx.currentTime);
    padSubGain.connect(padFilter);

    this.currentTheme = useSceneStore.getState().theme;
    const freqs =
      this.currentTheme === 'light' ? this.lightChord : this.darkChord;

    this.padOscs = freqs.map((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.detune.setValueAtTime((idx - 1.5) * 4.5, ctx.currentTime);
      const voiceGain = ctx.createGain();
      voiceGain.gain.setValueAtTime(idx === 0 ? 0.36 : 0.2, ctx.currentTime);
      osc.connect(voiceGain);
      voiceGain.connect(padSubGain);
      osc.start();
      return osc;
    });

    // Layer 2: Soft glassy arpeggio pulse (fades in during Showcase/Projects)
    const arpFilter = ctx.createBiquadFilter();
    arpFilter.type = 'lowpass';
    arpFilter.frequency.setValueAtTime(950, ctx.currentTime);
    arpFilter.connect(masterGain);
    this.arpFilter = arpFilter;

    const arpGain = ctx.createGain();
    arpGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    arpGain.connect(arpFilter);
    this.arpGain = arpGain;

    this.arpInterval = window.setInterval(() => {
      if (!this.ctx || !this.arpGain || this.ctx.state !== 'running') return;
      const state = useSceneStore.getState();
      if (!state.musicEnabled || document.hidden) return;
      if (state.transient.scrollProgress < 0.14) return;

      const scale = state.theme === 'light' ? this.lightArp : this.darkArp;
      const note = scale[this.arpStep % scale.length];
      this.arpStep++;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(note, now);
      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(0.11, now + 0.035);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.62);
      osc.connect(env);
      env.connect(this.arpGain);
      osc.start(now);
      osc.stop(now + 0.68);
    }, 520);

    // Layer 3: Scroll-velocity airy pink-noise shimmer
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      output[i] = (b0 + b1 + b2 + white * 0.1848) * 0.04;
    }

    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = noiseBuffer;
    noiseSrc.loop = true;

    const shimmerBand = ctx.createBiquadFilter();
    shimmerBand.type = 'bandpass';
    shimmerBand.frequency.setValueAtTime(1100, ctx.currentTime);
    shimmerBand.Q.setValueAtTime(0.85, ctx.currentTime);

    const shimmerGain = ctx.createGain();
    shimmerGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    this.shimmerGain = shimmerGain;

    noiseSrc.connect(shimmerBand);
    shimmerBand.connect(shimmerGain);
    shimmerGain.connect(masterGain);
    noiseSrc.start();

    this.isStarted = true;
    this.startModulationLoop();
  }

  private startModulationLoop() {
    const tick = () => {
      const state = useSceneStore.getState();
      const hidden = typeof document !== 'undefined' && document.hidden;
      const duckFactor = state.isSpeaking || state.isListening ? 0.28 : 1.0;
      const targetMaster =
        !state.musicEnabled || hidden ? 0.0001 : state.musicVolume * duckFactor;

      if (this.customAudio) {
        this.customAudio.volume +=
          (Math.max(0, Math.min(1, targetMaster)) - this.customAudio.volume) * 0.12;
      }

      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        const p = state.transient.scrollProgress;
        const vel = Math.min(1, state.transient.scrollVelocity / 18);

        // Smooth master gain + ducking
        this.masterGain.gain.setTargetAtTime(targetMaster, now, 0.15);

        // Scroll-reactive filter sweep (~240Hz hero -> ~1350Hz showcase -> ~480Hz contact)
        const bell = Math.sin(Math.min(1, Math.max(0, (p - 0.1) / 0.8)) * Math.PI);
        if (this.padFilter) {
          const cutoff = 240 + bell * 1050 + vel * 260;
          this.padFilter.frequency.setTargetAtTime(cutoff, now, 0.14);
        }
        if (this.arpFilter) {
          this.arpFilter.frequency.setTargetAtTime(720 + bell * 920, now, 0.16);
        }

        // Arpeggio swell during Showcase (0.36-0.58) & Projects (0.58-0.76)
        if (this.arpGain) {
          const arpWeight =
            p > 0.16 && p < 0.88
              ? Math.sin(((p - 0.16) / 0.72) * Math.PI) * 0.9
              : 0.02;
          this.arpGain.gain.setTargetAtTime(arpWeight, now, 0.18);
        }

        // Air shimmer driven by scroll velocity
        if (this.shimmerGain) {
          this.shimmerGain.gain.setTargetAtTime(0.015 + vel * 0.14, now, 0.12);
        }

        // Smoothly retune pad voicing when Dark/Light theme switches
        if (state.theme !== this.currentTheme) {
          this.currentTheme = state.theme;
          const nextChord =
            this.currentTheme === 'light' ? this.lightChord : this.darkChord;
          this.padOscs.forEach((osc, i) => {
            osc.frequency.setTargetAtTime(nextChord[i], now, 0.35);
          });
        }
      }

      this.modRafId = requestAnimationFrame(tick);
    };

    if (this.modRafId === undefined) {
      this.modRafId = requestAnimationFrame(tick);
    }
  }

  public dispose() {
    if (this.arpInterval !== undefined) {
      window.clearInterval(this.arpInterval);
      this.arpInterval = undefined;
    }
    if (this.modRafId !== undefined) {
      cancelAnimationFrame(this.modRafId);
      this.modRafId = undefined;
    }
    if (this.customAudio) {
      this.customAudio.pause();
      this.customAudio = null;
    }
    this.padOscs.forEach((osc) => {
      try {
        osc.stop();
      } catch {
        // Ignore already stopped
      }
    });
    this.padOscs = [];
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
    this.isStarted = false;
  }
}

const sharedSynth = new AdaptiveTechSynth();

export async function unlockAdaptiveAudio() {
  await sharedSynth.start();
}

export function useAdaptiveAudio(prefersReducedMotion: boolean) {
  const musicEnabled = useSceneStore((s) => s.musicEnabled);

  useEffect(() => {
    if (musicEnabled && !prefersReducedMotion) {
      void sharedSynth.start();
    }
  }, [musicEnabled, prefersReducedMotion]);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) {
        // Handled smoothly inside synth loop
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);
}
