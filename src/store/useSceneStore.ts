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
export type LanguageCode = 'en' | 'ta';

export type RobotAction =
  | 'idle'
  | 'wave'
  | 'talk'
  | 'think'
  | 'listen'
  | 'celebrate'
  | 'sleep'
  | 'langSwitch'
  | 'contactPrompt'
  | 'themeReact';

export interface TransientTelemetry {
  scrollProgress: number;
  scrollVelocity: number;
  pointerX: number;
  pointerY: number;
  /** Subtle touch drag delta on mobile */
  touchTiltX: number;
  touchTiltY: number;
  /** Real-time speech energy pulse [0..1] */
  speechPulse: number;
  /** Real-time audio amplitude [0..1] (AnalyserNode FFT or TTS cadence) */
  audioLevel: number;
  /** Timestamp (ms) of last user interaction for sleep idle timer */
  lastInteractionMs: number;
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

function getInitialLanguage(): LanguageCode {
  if (typeof window === 'undefined') return 'en';
  try {
    const stored = window.localStorage.getItem('portfolio-lang');
    if (stored === 'ta' || stored === 'en') {
      return stored;
    }
  } catch {
    // Ignore storage errors
  }
  return 'en';
}

function applyThemeToDocument(theme: ThemeMode) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.classList.toggle('light', theme === 'light');
  document.body.style.backgroundColor = theme === 'dark' ? '#050608' : '#f5f5f7';
  document.body.style.color = theme === 'dark' ? '#f5f5f7' : '#111318';
}

function applyLanguageToDocument(lang: LanguageCode) {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = lang;
}

interface SceneState {
  theme: ThemeMode;
  language: LanguageCode;
  activeSection: SectionId;
  robotMood: RobotMood;
  robotAction: RobotAction;
  waveNonce: number;
  celebrateNonce: number;
  themeReactNonce: number;
  langSwitchNonce: number;
  contactPromptNonce: number;
  preloaderDone: boolean;
  hasEnteredExperience: boolean;
  canvasReady: boolean;
  webglFailed: boolean;
  selectedProjectId: string | null;
  isResumeOpen: boolean;
  isContactOpen: boolean;
  isCommandPaletteOpen: boolean;
  isChatOpen: boolean;
  isSpeaking: boolean;
  isThinking: boolean;
  isListening: boolean;
  isMuted: boolean;
  musicEnabled: boolean;
  musicVolume: number;
  captionText: string | null;
  ttsNotice: string | null;
  toastMessage: string | null;
  cursorInteractive: boolean;
  /** Transient mutable values read inside R3F useFrame & audio loop without React re-renders */
  transient: TransientTelemetry;

  toggleTheme: () => void;
  setTheme: (theme: ThemeMode) => void;
  setLanguage: (language: LanguageCode) => void;
  toggleLanguage: () => void;
  setActiveSection: (section: SectionId) => void;
  setRobotMood: (mood: RobotMood) => void;
  setRobotAction: (action: RobotAction) => void;
  triggerWave: () => void;
  triggerCelebrate: () => void;
  triggerThemeReact: () => void;
  triggerLangSwitch: () => void;
  triggerContactPrompt: () => void;
  setPreloaderDone: (done: boolean) => void;
  setHasEnteredExperience: (entered: boolean) => void;
  setCanvasReady: (ready: boolean) => void;
  setWebglFailed: (failed: boolean) => void;
  setSelectedProjectId: (id: string | null) => void;
  setResumeOpen: (open: boolean) => void;
  setContactOpen: (open: boolean) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setChatOpen: (open: boolean) => void;
  setSpeaking: (speaking: boolean) => void;
  setThinking: (thinking: boolean) => void;
  setListening: (listening: boolean) => void;
  setMuted: (muted: boolean) => void;
  toggleMuted: () => void;
  setMusicEnabled: (enabled: boolean) => void;
  toggleMusicEnabled: () => void;
  setMusicVolume: (volume: number) => void;
  setCaptionText: (text: string | null) => void;
  setTtsNotice: (notice: string | null) => void;
  setSpeechPulse: (pulse: number) => void;
  setAudioLevel: (level: number) => void;
  setScrollVelocity: (velocity: number) => void;
  markUserInteraction: () => void;
  showToast: (message: string) => void;
  setCursorInteractive: (active: boolean) => void;
  setScrollProgress: (progress: number) => void;
  setPointer: (x: number, y: number) => void;
  setTouchTilt: (x: number, y: number) => void;
}

let toastTimer: number | undefined;
let themeReactTimer: number | undefined;
let langSwitchTimer: number | undefined;
let contactPromptTimer: number | undefined;

const initialTheme = getInitialTheme();
const initialLanguage = getInitialLanguage();
applyThemeToDocument(initialTheme);
applyLanguageToDocument(initialLanguage);

function resolveRestingAction(state: SceneState): RobotAction {
  if (state.isSpeaking) return 'talk';
  if (state.isListening) return 'listen';
  if (state.isThinking) return 'think';
  return 'idle';
}

export const useSceneStore = create<SceneState>((set, get) => ({
  theme: initialTheme,
  language: initialLanguage,
  activeSection: 'hero',
  robotMood: 'neutral',
  robotAction: 'idle',
  waveNonce: 0,
  celebrateNonce: 0,
  themeReactNonce: 0,
  langSwitchNonce: 0,
  contactPromptNonce: 0,
  preloaderDone: false,
  hasEnteredExperience: false,
  canvasReady: false,
  webglFailed: false,
  selectedProjectId: null,
  isResumeOpen: false,
  isContactOpen: false,
  isCommandPaletteOpen: false,
  isChatOpen: false,
  isSpeaking: false,
  isThinking: false,
  isListening: false,
  isMuted: false,
  musicEnabled: false,
  musicVolume: 0.18,
  captionText: null,
  ttsNotice: null,
  toastMessage: null,
  cursorInteractive: false,

  transient: {
    scrollProgress: 0,
    scrollVelocity: 0,
    pointerX: 0,
    pointerY: 0,
    touchTiltX: 0,
    touchTiltY: 0,
    speechPulse: 0,
    audioLevel: 0,
    lastInteractionMs: typeof performance !== 'undefined' ? performance.now() : 0,
  },

  setTheme: (theme) => {
    applyThemeToDocument(theme);
    try {
      window.localStorage.setItem('portfolio-theme', theme);
    } catch {
      // Ignore storage errors
    }
    set({ theme });
    get().markUserInteraction();
    get().triggerThemeReact();
  },

  toggleTheme: () => {
    const next: ThemeMode = get().theme === 'dark' ? 'light' : 'dark';
    get().setTheme(next);
  },

  setLanguage: (language) => {
    if (get().language === language) return;
    applyLanguageToDocument(language);
    try {
      window.localStorage.setItem('portfolio-lang', language);
    } catch {
      // Ignore storage errors
    }
    set({ language, ttsNotice: null });
    get().markUserInteraction();
    get().triggerLangSwitch();
  },

  toggleLanguage: () => {
    const next: LanguageCode = get().language === 'en' ? 'ta' : 'en';
    get().setLanguage(next);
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
    get().markUserInteraction();
    set((state) => ({ waveNonce: state.waveNonce + 1, robotAction: 'wave' }));
  },

  triggerCelebrate: () => {
    get().markUserInteraction();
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
        set({ robotAction: resolveRestingAction(get()) });
      }
    }, 700);
  },

  triggerLangSwitch: () => {
    if (langSwitchTimer !== undefined) {
      window.clearTimeout(langSwitchTimer);
    }
    set((state) => ({
      langSwitchNonce: state.langSwitchNonce + 1,
      robotAction: 'langSwitch',
    }));
    langSwitchTimer = window.setTimeout(() => {
      if (get().robotAction === 'langSwitch') {
        set({ robotAction: resolveRestingAction(get()) });
      }
    }, 850);
  },

  triggerContactPrompt: () => {
    if (contactPromptTimer !== undefined) {
      window.clearTimeout(contactPromptTimer);
    }
    set((state) => ({
      contactPromptNonce: state.contactPromptNonce + 1,
      robotAction: 'contactPrompt',
    }));
    contactPromptTimer = window.setTimeout(() => {
      if (get().robotAction === 'contactPrompt') {
        set({ robotAction: resolveRestingAction(get()) });
      }
    }, 1100);
  },

  setPreloaderDone: (done) => {
    if (get().preloaderDone !== done) {
      set({ preloaderDone: done });
    }
  },

  setHasEnteredExperience: (entered) => {
    if (get().hasEnteredExperience !== entered) {
      set({ hasEnteredExperience: entered });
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
    get().markUserInteraction();
    set({ selectedProjectId: id });
  },

  setResumeOpen: (open) => {
    get().markUserInteraction();
    set({ isResumeOpen: open });
  },

  setContactOpen: (open) => {
    get().markUserInteraction();
    set({ isContactOpen: open });
    if (open) {
      get().triggerContactPrompt();
    }
  },

  setCommandPaletteOpen: (open) => {
    get().markUserInteraction();
    set({ isCommandPaletteOpen: open });
  },

  setChatOpen: (open) => {
    get().markUserInteraction();
    set({ isChatOpen: open });
  },

  setSpeaking: (speaking) => {
    if (speaking) get().markUserInteraction();
    set({
      isSpeaking: speaking,
      robotAction: speaking
        ? 'talk'
        : get().isListening
          ? 'listen'
          : get().isThinking
            ? 'think'
            : 'idle',
    });
  },

  setThinking: (thinking) => {
    if (thinking) get().markUserInteraction();
    set({
      isThinking: thinking,
      robotAction: thinking
        ? 'think'
        : get().isSpeaking
          ? 'talk'
          : get().isListening
            ? 'listen'
            : 'idle',
    });
  },

  setListening: (listening) => {
    if (listening) get().markUserInteraction();
    set({
      isListening: listening,
      robotAction: listening
        ? 'listen'
        : get().isSpeaking
          ? 'talk'
          : get().isThinking
            ? 'think'
            : 'idle',
    });
  },

  setMuted: (muted) => {
    set({ isMuted: muted });
  },

  toggleMuted: () => {
    set((state) => ({ isMuted: !state.isMuted }));
  },

  setMusicEnabled: (enabled) => {
    set({ musicEnabled: enabled });
  },

  toggleMusicEnabled: () => {
    set((state) => ({ musicEnabled: !state.musicEnabled }));
  },

  setMusicVolume: (volume) => {
    set({ musicVolume: Math.max(0, Math.min(0.6, volume)) });
  },

  setCaptionText: (text) => {
    set({ captionText: text });
  },

  setTtsNotice: (notice) => {
    set({ ttsNotice: notice });
  },

  setSpeechPulse: (pulse) => {
    get().transient.speechPulse = Math.max(0, Math.min(1, pulse));
  },

  setAudioLevel: (level) => {
    get().transient.audioLevel = Math.max(0, Math.min(1, level));
  },

  setScrollVelocity: (velocity) => {
    get().transient.scrollVelocity = velocity;
  },

  markUserInteraction: () => {
    const now = typeof performance !== 'undefined' ? performance.now() : 0;
    get().transient.lastInteractionMs = now;
    if (get().robotAction === 'sleep') {
      set({ robotAction: resolveRestingAction(get()) });
    }
  },

  showToast: (message) => {
    if (toastTimer !== undefined) {
      window.clearTimeout(toastTimer);
    }
    set({ toastMessage: message });
    toastTimer = window.setTimeout(() => {
      set({ toastMessage: null });
    }, 2600);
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
    t.lastInteractionMs = typeof performance !== 'undefined' ? performance.now() : 0;
  },

  setTouchTilt: (x, y) => {
    const t = get().transient;
    t.touchTiltX = Math.max(-1, Math.min(1, x));
    t.touchTiltY = Math.max(-1, Math.min(1, y));
    t.lastInteractionMs = typeof performance !== 'undefined' ? performance.now() : 0;
  },
}));
