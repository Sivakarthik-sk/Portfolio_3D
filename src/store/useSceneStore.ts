import { create } from 'zustand';

export type SectionId =
  | 'hero'
  | 'about'
  | 'showcase'
  | 'projects'
  | 'research'
  | 'contact';

export type RobotMood = 'neutral' | 'happy' | 'focused';
export type ThemeMode = 'dark' | 'light';
export type RobotAction =
  | 'idle'
  | 'wave'
  | 'talk'
  | 'think'
  | 'celebrate'
  | 'themeReact';

export interface TransientTelemetry {
  scrollProgress: number;
  pointerX: number;
  pointerY: number;
  /** Subtle touch drag delta on mobile */
  touchTiltX: number;
  touchTiltY: number;
  /** Real-time speech energy pulse [0..1] driven by Web Speech boundaries */
  speechPulse: number;
}

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark';
  try {
    const stored = window.localStorage.getItem('portfolio-theme');
    if (stored === 'light' || stored === 'dark') {
      return stored;
    }
  } catch {
    // Ignore storage errors
  }
  return 'dark';
}

function applyThemeToDocument(theme: ThemeMode) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.classList.toggle('light', theme === 'light');
  document.body.style.backgroundColor = theme === 'dark' ? '#050608' : '#f5f5f7';
  document.body.style.color = theme === 'dark' ? '#f5f5f7' : '#111318';
}

interface SceneState {
  theme: ThemeMode;
  activeSection: SectionId;
  robotMood: RobotMood;
  robotAction: RobotAction;
  waveNonce: number;
  celebrateNonce: number;
  themeReactNonce: number;
  preloaderDone: boolean;
  canvasReady: boolean;
  webglFailed: boolean;
  selectedProjectId: string | null;
  isResumeOpen: boolean;
  isCommandPaletteOpen: boolean;
  isChatOpen: boolean;
  isSpeaking: boolean;
  isThinking: boolean;
  isMuted: boolean;
  toastMessage: string | null;
  cursorInteractive: boolean;
  /** Transient mutable values read inside R3F useFrame without React re-renders */
  transient: TransientTelemetry;

  toggleTheme: () => void;
  setTheme: (theme: ThemeMode) => void;
  setActiveSection: (section: SectionId) => void;
  setRobotMood: (mood: RobotMood) => void;
  setRobotAction: (action: RobotAction) => void;
  triggerWave: () => void;
  triggerCelebrate: () => void;
  triggerThemeReact: () => void;
  setPreloaderDone: (done: boolean) => void;
  setCanvasReady: (ready: boolean) => void;
  setWebglFailed: (failed: boolean) => void;
  setSelectedProjectId: (id: string | null) => void;
  setResumeOpen: (open: boolean) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setChatOpen: (open: boolean) => void;
  setSpeaking: (speaking: boolean) => void;
  setThinking: (thinking: boolean) => void;
  setMuted: (muted: boolean) => void;
  toggleMuted: () => void;
  setSpeechPulse: (pulse: number) => void;
  showToast: (message: string) => void;
  setCursorInteractive: (active: boolean) => void;
  setScrollProgress: (progress: number) => void;
  setPointer: (x: number, y: number) => void;
  setTouchTilt: (x: number, y: number) => void;
}

let toastTimer: number | undefined;
let themeReactTimer: number | undefined;

const initialTheme = getInitialTheme();
applyThemeToDocument(initialTheme);

export const useSceneStore = create<SceneState>((set, get) => ({
  theme: initialTheme,
  activeSection: 'hero',
  robotMood: 'neutral',
  robotAction: 'idle',
  waveNonce: 0,
  celebrateNonce: 0,
  themeReactNonce: 0,
  preloaderDone: false,
  canvasReady: false,
  webglFailed: false,
  selectedProjectId: null,
  isResumeOpen: false,
  isCommandPaletteOpen: false,
  isChatOpen: false,
  isSpeaking: false,
  isThinking: false,
  isMuted: false,
  toastMessage: null,
  cursorInteractive: false,

  transient: {
    scrollProgress: 0,
    pointerX: 0,
    pointerY: 0,
    touchTiltX: 0,
    touchTiltY: 0,
    speechPulse: 0,
  },

  setTheme: (theme) => {
    applyThemeToDocument(theme);
    try {
      window.localStorage.setItem('portfolio-theme', theme);
    } catch {
      // Ignore storage errors
    }
    set({ theme });
    get().triggerThemeReact();
  },

  toggleTheme: () => {
    const next: ThemeMode = get().theme === 'dark' ? 'light' : 'dark';
    get().setTheme(next);
  },

  setActiveSection: (section) => {
    if (get().activeSection !== section) {
      set({ activeSection: section });
    }
  },

  setRobotMood: (mood) => {
    if (get().robotMood !== mood) {
      set({ robotMood: mood });
    }
  },

  setRobotAction: (action) => {
    if (get().robotAction !== action) {
      set({ robotAction: action });
    }
  },

  triggerWave: () => {
    set((state) => ({ waveNonce: state.waveNonce + 1, robotAction: 'wave' }));
  },

  triggerCelebrate: () => {
    set((state) => ({
      celebrateNonce: state.celebrateNonce + 1,
      robotAction: 'celebrate',
    }));
  },

  triggerThemeReact: () => {
    if (themeReactTimer !== undefined) {
      window.clearTimeout(themeReactTimer);
    }
    set((state) => ({
      themeReactNonce: state.themeReactNonce + 1,
      robotAction: 'themeReact',
    }));
    themeReactTimer = window.setTimeout(() => {
      if (get().robotAction === 'themeReact') {
        set({
          robotAction: get().isSpeaking
            ? 'talk'
            : get().isThinking
              ? 'think'
              : 'idle',
        });
      }
    }, 700);
  },

  setPreloaderDone: (done) => {
    if (get().preloaderDone !== done) {
      set({ preloaderDone: done });
    }
  },

  setCanvasReady: (ready) => {
    if (get().canvasReady !== ready) {
      set({ canvasReady: ready });
    }
  },

  setWebglFailed: (failed) => {
    if (get().webglFailed !== failed) {
      set({ webglFailed: failed });
    }
  },

  setSelectedProjectId: (id) => {
    set({ selectedProjectId: id });
  },

  setResumeOpen: (open) => {
    set({ isResumeOpen: open });
  },

  setCommandPaletteOpen: (open) => {
    set({ isCommandPaletteOpen: open });
  },

  setChatOpen: (open) => {
    set({ isChatOpen: open });
  },

  setSpeaking: (speaking) => {
    set({
      isSpeaking: speaking,
      robotAction: speaking ? 'talk' : get().isThinking ? 'think' : 'idle',
    });
  },

  setThinking: (thinking) => {
    set({
      isThinking: thinking,
      robotAction: thinking ? 'think' : get().isSpeaking ? 'talk' : 'idle',
    });
  },

  setMuted: (muted) => {
    set({ isMuted: muted });
  },

  toggleMuted: () => {
    set((state) => ({ isMuted: !state.isMuted }));
  },

  setSpeechPulse: (pulse) => {
    get().transient.speechPulse = Math.max(0, Math.min(1, pulse));
  },

  showToast: (message) => {
    if (toastTimer !== undefined) {
      window.clearTimeout(toastTimer);
    }
    set({ toastMessage: message });
    toastTimer = window.setTimeout(() => {
      set({ toastMessage: null });
    }, 2400);
  },

  setCursorInteractive: (active) => {
    if (get().cursorInteractive !== active) {
      set({ cursorInteractive: active });
    }
  },

  setScrollProgress: (progress) => {
    get().transient.scrollProgress = Math.max(0, Math.min(1, progress));
  },

  setPointer: (x, y) => {
    const t = get().transient;
    t.pointerX = Math.max(-1, Math.min(1, x));
    t.pointerY = Math.max(-1, Math.min(1, y));
  },

  setTouchTilt: (x, y) => {
    const t = get().transient;
    t.touchTiltX = Math.max(-1, Math.min(1, x));
    t.touchTiltY = Math.max(-1, Math.min(1, y));
  },
}));
