import { useEffect, useRef, useState } from 'react';
import {
  Command,
  Hand,
  Moon,
  Music,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { NAV_ITEMS, PORTFOLIO_PROFILE } from '../../data/portfolio';
import { unlockAdaptiveAudio } from '../../hooks/useAdaptiveAudio';
import { scrollToSection } from '../../hooks/useLenisGsap';
import { useRobotSpeech } from '../../hooks/useRobotSpeech';
import { useSceneStore } from '../../store/useSceneStore';
import { MagneticButton } from './MagneticButton';

export function Navbar() {
  const activeSection = useSceneStore((s) => s.activeSection);
  const theme = useSceneStore((s) => s.theme);
  const toggleTheme = useSceneStore((s) => s.toggleTheme);
  const language = useSceneStore((s) => s.language);
  const toggleLanguage = useSceneStore((s) => s.toggleLanguage);
  const isMuted = useSceneStore((s) => s.isMuted);
  const toggleMuted = useSceneStore((s) => s.toggleMuted);
  const musicEnabled = useSceneStore((s) => s.musicEnabled);
  const setMusicEnabled = useSceneStore((s) => s.setMusicEnabled);
  const musicVolume = useSceneStore((s) => s.musicVolume);
  const setMusicVolume = useSceneStore((s) => s.setMusicVolume);
  const triggerWave = useSceneStore((s) => s.triggerWave);
  const setCommandPaletteOpen = useSceneStore((s) => s.setCommandPaletteOpen);

  const { speak } = useRobotSpeech();
  const [audioPopoverOpen, setAudioPopoverOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!audioPopoverOpen) return;
    const onDown = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setAudioPopoverOpen(false);
      }
    };
    window.addEventListener('mousedown', onDown);
    return () => window.removeEventListener('mousedown', onDown);
  }, [audioPopoverOpen]);

  const handleSayHi = () => {
    triggerWave();
    if (!useSceneStore.getState().isMuted) {
      const lang = useSceneStore.getState().language;
      const script =
        lang === 'ta'
          ? PORTFOLIO_PROFILE.spokenIntroTa
          : PORTFOLIO_PROFILE.spokenIntro;
      speak(script, { language: lang, isIntro: true, caption: script });
    }
  };

  const handleToggleMusic = () => {
    const next = !musicEnabled;
    setMusicEnabled(next);
    if (next) {
      void unlockAdaptiveAudio();
    }
  };

  const trackMoodLabel =
    theme === 'dark' ? 'Obsidian Ambient' : 'Daylight Glass';

  return (
    <header
      data-no-robot-click="true"
      className="fixed top-4 left-1/2 z-40 w-[calc(100%-1.5rem)] max-w-5xl -translate-x-1/2"
    >
      <nav
        aria-label="Primary navigation"
        className="glass-surface relative flex items-center justify-between gap-2 rounded-full px-3 py-2 sm:px-4"
      >
        <button
          type="button"
          onClick={() => scrollToSection('[data-section="hero"]')}
          className="font-display flex items-center gap-2 rounded-full px-2 py-1 text-sm font-bold tracking-tight text-[var(--text-primary)] transition-colors hover:text-[var(--accent)] cursor-pointer"
        >
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--accent)] animate-pulse-dot" />
          {PORTFOLIO_PROFILE.brandMark}
        </button>

        <div className="hidden items-center gap-0.5 lg:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(`[data-section="${item.id}"]`)}
                className={`relative rounded-full px-3 py-1.5 text-xs font-medium transition-colors duration-200 cursor-pointer ${
                  isActive
                    ? 'text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {isActive && (
                  <span className="absolute inset-0 -z-10 rounded-full border border-[var(--glass-border)] bg-[var(--pill-bg)] transition-all duration-300" />
                )}
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          {/* Bilingual EN | தமிழ் Toggle */}
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label="Toggle language between English and Tamil"
            title="Switch Language (EN / தமிழ்)"
            className="flex items-center gap-1 rounded-full border border-[var(--glass-border)] bg-[var(--pill-bg)] px-2.5 py-1.5 text-[11px] font-medium transition-colors hover:border-[var(--glass-border-hover)] cursor-pointer"
          >
            <span
              className={
                language === 'en'
                  ? 'font-mono-tech font-semibold text-[var(--accent)]'
                  : 'font-mono-tech text-[var(--text-muted)]'
              }
            >
              EN
            </span>
            <span className="text-[var(--text-muted)]">|</span>
            <span
              className={
                language === 'ta'
                  ? 'font-tamil font-semibold text-[var(--accent)]'
                  : 'font-tamil text-[var(--text-muted)]'
              }
            >
              தமிழ்
            </span>
          </button>

          {/* Command Palette Hint Pill */}
          <button
            type="button"
            onClick={() => setCommandPaletteOpen(true)}
            aria-label="Open command palette"
            title="Command Palette (Ctrl/Cmd + K)"
            className="hidden items-center gap-1 rounded-full border border-[var(--glass-border)] bg-[var(--pill-bg)] px-2.5 py-1.5 font-mono-tech text-[10px] text-[var(--text-secondary)] transition-colors hover:border-[var(--glass-border-hover)] hover:text-[var(--text-primary)] cursor-pointer sm:inline-flex"
          >
            <Command className="h-3 w-3" />
            <span>K</span>
          </button>

          {/* Animated 3-Bar Music Equalizer + Popover */}
          <div ref={popoverRef} className="relative">
            <button
              type="button"
              onClick={() => setAudioPopoverOpen((prev) => !prev)}
              aria-label="Audio and ambient music mixer"
              title={`Ambient Music (${trackMoodLabel})`}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--glass-border)] bg-[var(--pill-bg)] transition-colors hover:border-[var(--glass-border-hover)] cursor-pointer"
            >
              <span className="flex items-end gap-[2px] h-3">
                <span
                  className={`w-[2px] rounded-full transition-all ${
                    musicEnabled
                      ? 'h-2.5 bg-[var(--accent)] animate-pulse'
                      : 'h-1 bg-[var(--text-muted)]'
                  }`}
                />
                <span
                  className={`w-[2px] rounded-full transition-all ${
                    musicEnabled
                      ? 'h-3 bg-[var(--accent)] animate-pulse [animation-delay:150ms]'
                      : 'h-1.5 bg-[var(--text-muted)]'
                  }`}
                />
                <span
                  className={`w-[2px] rounded-full transition-all ${
                    musicEnabled
                      ? 'h-2 bg-[var(--accent)] animate-pulse [animation-delay:300ms]'
                      : 'h-1 bg-[var(--text-muted)]'
                  }`}
                />
              </span>
            </button>

            {audioPopoverOpen && (
              <div className="glass-elevated absolute top-11 right-0 z-50 w-64 rounded-2xl p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-mono-tech text-[10px] tracking-wider text-[var(--accent)]">
                      ADAPTIVE SYNTH
                    </div>
                    <div className="font-display text-xs font-semibold text-[var(--text-primary)]">
                      {trackMoodLabel}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleToggleMusic}
                    className={`rounded-full px-2.5 py-1 font-mono-tech text-[10px] font-medium cursor-pointer ${
                      musicEnabled
                        ? 'bg-[var(--accent)] text-white'
                        : 'theme-pill text-[var(--text-secondary)]'
                    }`}
                  >
                    {musicEnabled ? 'ON' : 'MUTED'}
                  </button>
                </div>

                <div className="mt-3">
                  <div className="flex items-center justify-between font-mono-tech text-[10px] text-[var(--text-secondary)]">
                    <span className="inline-flex items-center gap-1">
                      <Music className="h-3 w-3" />
                      Volume
                    </span>
                    <span>{Math.round((musicVolume / 0.6) * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={0.6}
                    step={0.01}
                    value={musicVolume}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setMusicVolume(val);
                      if (val > 0 && !musicEnabled) {
                        setMusicEnabled(true);
                        void unlockAdaptiveAudio();
                      }
                    }}
                    className="mt-1.5 w-full accent-[var(--accent)] cursor-pointer"
                  />
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-[var(--glass-border)] pt-2.5">
                  <span className="font-mono-tech text-[10px] text-[var(--text-secondary)]">
                    ROBOT VOICE
                  </span>
                  <button
                    type="button"
                    onClick={toggleMuted}
                    className="theme-pill inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono-tech text-[10px] cursor-pointer"
                  >
                    {isMuted ? (
                      <>
                        <VolumeX className="h-3 w-3" />
                        <span>Muted</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-3 w-3 text-[var(--accent)]" />
                        <span>Active</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Voice Sound On / Muted Quick Toggle */}
          <button
            type="button"
            onClick={toggleMuted}
            aria-label={isMuted ? 'Unmute robot speech' : 'Mute robot speech'}
            title={isMuted ? 'Voice Muted' : 'Voice On'}
            className="hidden h-8 w-8 items-center justify-center rounded-full border border-[var(--glass-border)] bg-[var(--pill-bg)] text-[var(--text-secondary)] transition-colors hover:border-[var(--glass-border-hover)] hover:text-[var(--text-primary)] cursor-pointer sm:flex"
          >
            {isMuted ? (
              <VolumeX className="h-3.5 w-3.5" />
            ) : (
              <Volume2 className="h-3.5 w-3.5 text-[var(--accent)]" />
            )}
          </button>

          {/* Dark / Light Mode Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
            title={
              theme === 'dark'
                ? 'Apple Ceramic Daylight Mode'
                : 'Obsidian Studio Dark Mode'
            }
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--glass-border)] bg-[var(--pill-bg)] text-[var(--text-primary)] transition-transform duration-300 hover:scale-105 hover:border-[var(--glass-border-hover)] cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="h-3.5 w-3.5 text-[var(--accent)]" />
            ) : (
              <Moon className="h-3.5 w-3.5 text-[var(--accent)]" />
            )}
          </button>

          <MagneticButton strength={0.18}>
            <button
              type="button"
              onClick={handleSayHi}
              className="flex items-center gap-1.5 rounded-full border border-[var(--accent)]/35 bg-[var(--accent)]/12 px-3 py-1.5 text-xs font-medium text-[var(--accent)] transition-all hover:bg-[var(--accent)]/22 active:scale-95 cursor-pointer"
              title="Make the 3D companion wave & speak"
            >
              <Hand className="h-3.5 w-3.5" />
              <span className={language === 'ta' ? 'font-tamil' : ''}>
                {language === 'ta' ? 'வணக்கம்' : 'Say Hi'}
              </span>
            </button>
          </MagneticButton>
        </div>
      </nav>
    </header>
  );
}
