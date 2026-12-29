import { Command, Hand, Moon, Sun, Volume2, VolumeX } from 'lucide-react';
import { NAV_ITEMS, PORTFOLIO_PROFILE } from '../../data/portfolio';
import { scrollToSection } from '../../hooks/useLenisGsap';
import { useRobotSpeech } from '../../hooks/useRobotSpeech';
import { useSceneStore } from '../../store/useSceneStore';
import { MagneticButton } from './MagneticButton';

export function Navbar() {
  const activeSection = useSceneStore((s) => s.activeSection);
  const theme = useSceneStore((s) => s.theme);
  const toggleTheme = useSceneStore((s) => s.toggleTheme);
  const isMuted = useSceneStore((s) => s.isMuted);
  const toggleMuted = useSceneStore((s) => s.toggleMuted);
  const triggerWave = useSceneStore((s) => s.triggerWave);
  const setCommandPaletteOpen = useSceneStore((s) => s.setCommandPaletteOpen);

  const { speak } = useRobotSpeech();

  const handleSayHi = () => {
    triggerWave();
    if (!useSceneStore.getState().isMuted) {
      speak(PORTFOLIO_PROFILE.spokenIntro);
    }
  };

  return (
    <header
      data-no-robot-click="true"
      className="fixed top-4 left-1/2 z-40 w-[calc(100%-1.5rem)] max-w-4xl -translate-x-1/2"
    >
      <nav
        aria-label="Primary navigation"
        className="glass-surface flex items-center justify-between gap-2 rounded-full px-3 py-2 sm:px-4"
      >
        <button
          type="button"
          onClick={() => scrollToSection('[data-section="hero"]')}
          className="font-display flex items-center gap-2 rounded-full px-2.5 py-1 text-sm font-bold tracking-tight text-[var(--text-primary)] transition-colors hover:text-[var(--accent)] cursor-pointer"
        >
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--accent)] animate-pulse-dot" />
          {PORTFOLIO_PROFILE.brandMark}
        </button>

        <div className="hidden items-center gap-1 md:flex">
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

          {/* Sound On / Muted Toggle */}
          <button
            type="button"
            onClick={toggleMuted}
            aria-label={isMuted ? 'Unmute robot speech' : 'Mute robot speech'}
            title={isMuted ? 'Sound Muted' : 'Sound On'}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--glass-border)] bg-[var(--pill-bg)] text-[var(--text-secondary)] transition-colors hover:border-[var(--glass-border-hover)] hover:text-[var(--text-primary)] cursor-pointer"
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
              <span>Say Hi</span>
            </button>
          </MagneticButton>
        </div>
      </nav>
    </header>
  );
}
