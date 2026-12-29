import { useEffect, useMemo, useState } from 'react';
import {
  Bot,
  Compass,
  Copy,
  FileText,
  Hand,
  Moon,
  Search,
  Sparkles,
  Sun,
  Volume2,
} from 'lucide-react';
import { PORTFOLIO_PROFILE } from '../../data/portfolio';
import { scrollToSection } from '../../hooks/useLenisGsap';
import { useRobotSpeech } from '../../hooks/useRobotSpeech';
import { useSceneStore } from '../../store/useSceneStore';

interface PaletteItem {
  id: string;
  label: string;
  hint: string;
  category: string;
  icon: typeof Compass;
  run: () => void;
}

export function CommandPalette() {
  const isOpen = useSceneStore((s) => s.isCommandPaletteOpen);
  const setOpen = useSceneStore((s) => s.setCommandPaletteOpen);
  const theme = useSceneStore((s) => s.theme);
  const toggleTheme = useSceneStore((s) => s.toggleTheme);
  const triggerWave = useSceneStore((s) => s.triggerWave);
  const triggerCelebrate = useSceneStore((s) => s.triggerCelebrate);
  const setChatOpen = useSceneStore((s) => s.setChatOpen);
  const setResumeOpen = useSceneStore((s) => s.setResumeOpen);
  const setMuted = useSceneStore((s) => s.setMuted);
  const showToast = useSceneStore((s) => s.showToast);

  const { speak } = useRobotSpeech();
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(!useSceneStore.getState().isCommandPaletteOpen);
      } else if (e.key === 'Escape' && useSceneStore.getState().isCommandPaletteOpen) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setOpen]);

  useEffect(() => {
    if (!isOpen) setQuery('');
  }, [isOpen]);

  const items: PaletteItem[] = useMemo(
    () => [
      {
        id: 'nav-hero',
        label: 'Jump to Hero',
        hint: '00',
        category: 'Navigate',
        icon: Compass,
        run: () => scrollToSection('[data-section="hero"]'),
      },
      {
        id: 'nav-about',
        label: 'Jump to About & Stack',
        hint: '01',
        category: 'Navigate',
        icon: Compass,
        run: () => scrollToSection('[data-section="about"]'),
      },
      {
        id: 'nav-showcase',
        label: 'Jump to DCCF Flagship Showcase',
        hint: '02',
        category: 'Navigate',
        icon: Compass,
        run: () => scrollToSection('[data-section="showcase"]'),
      },
      {
        id: 'nav-projects',
        label: 'Jump to Selected Projects',
        hint: '03',
        category: 'Navigate',
        icon: Compass,
        run: () => scrollToSection('[data-section="projects"]'),
      },
      {
        id: 'nav-research',
        label: 'Jump to Research & Awards',
        hint: '04',
        category: 'Navigate',
        icon: Compass,
        run: () => scrollToSection('[data-section="research"]'),
      },
      {
        id: 'nav-contact',
        label: 'Jump to Contact Footer',
        hint: '05',
        category: 'Navigate',
        icon: Compass,
        run: () => scrollToSection('[data-section="contact"]'),
      },
      {
        id: 'toggle-theme',
        label:
          theme === 'dark'
            ? 'Switch to Apple Ceramic Light Mode'
            : 'Switch to Obsidian Dark Mode',
        hint: 'Theme',
        category: 'Studio',
        icon: theme === 'dark' ? Sun : Moon,
        run: () => toggleTheme(),
      },
      {
        id: 'robot-wave',
        label: 'Make Robot Wave',
        hint: 'Gesture',
        category: '3D Companion',
        icon: Hand,
        run: () => triggerWave(),
      },
      {
        id: 'robot-celebrate',
        label: 'Make Robot Celebrate (360° Spin)',
        hint: 'Double-Click',
        category: '3D Companion',
        icon: Sparkles,
        run: () => triggerCelebrate(),
      },
      {
        id: 'robot-intro',
        label: 'Hear Spoken Voice Intro',
        hint: 'TTS',
        category: '3D Companion',
        icon: Volume2,
        run: () => {
          setMuted(false);
          triggerWave();
          speak(PORTFOLIO_PROFILE.spokenIntro);
        },
      },
      {
        id: 'open-chat',
        label: 'Open Robot Chatbot (SIVA-BOT)',
        hint: 'AI',
        category: 'Assistant',
        icon: Bot,
        run: () => setChatOpen(true),
      },
      {
        id: 'preview-resume',
        label: 'Preview Interactive Resume',
        hint: 'CV',
        category: 'Recruiter',
        icon: FileText,
        run: () => setResumeOpen(true),
      },
      {
        id: 'copy-email',
        label: `Copy Email (${PORTFOLIO_PROFILE.email})`,
        hint: 'Clipboard',
        category: 'Recruiter',
        icon: Copy,
        run: () => {
          void navigator.clipboard
            ?.writeText(PORTFOLIO_PROFILE.email)
            .catch(() => undefined);
          showToast(`Copied ${PORTFOLIO_PROFILE.email}`);
        },
      },
    ],
    [
      setChatOpen,
      setMuted,
      setResumeOpen,
      showToast,
      speak,
      theme,
      toggleTheme,
      triggerCelebrate,
      triggerWave,
    ],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q),
    );
  }, [items, query]);

  if (!isOpen) return null;

  return (
    <div
      data-no-robot-click="true"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-24 backdrop-blur-sm"
      onClick={() => setOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Quick command palette"
        onClick={(e) => e.stopPropagation()}
        className="glass-elevated w-full max-w-xl overflow-hidden rounded-2xl"
      >
        <div className="flex items-center gap-3 border-b border-[var(--glass-border)] px-4 py-3.5">
          <Search className="h-4 w-4 text-[var(--accent)]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command, section, or robot action..."
            className="flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <span className="font-mono-tech rounded border border-[var(--glass-border)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]">
            ESC
          </span>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-[var(--text-secondary)]">
              No matching commands found.
            </div>
          ) : (
            filtered.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    item.run();
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-[var(--pill-bg)] cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <Icon className="h-4 w-4 text-[var(--accent)]" />
                    <span className="text-sm text-[var(--text-primary)]">
                      {item.label}
                    </span>
                  </div>
                  <span className="font-mono-tech text-[10px] text-[var(--text-muted)]">
                    {item.category} · {item.hint}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
