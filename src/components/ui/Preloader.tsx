import { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { PORTFOLIO_PROFILE } from '../../data/portfolio';
import { unlockAdaptiveAudio } from '../../hooks/useAdaptiveAudio';
import { speakRobotText } from '../../hooks/useRobotSpeech';
import { useSceneStore } from '../../store/useSceneStore';

interface PreloaderProps {
  prefersReducedMotion: boolean;
}

export function Preloader({ prefersReducedMotion }: PreloaderProps) {
  const canvasReady = useSceneStore((s) => s.canvasReady);
  const webglFailed = useSceneStore((s) => s.webglFailed);
  const preloaderDone = useSceneStore((s) => s.preloaderDone);
  const language = useSceneStore((s) => s.language);
  const setLanguage = useSceneStore((s) => s.setLanguage);
  const setPreloaderDone = useSceneStore((s) => s.setPreloaderDone);
  const setHasEnteredExperience = useSceneStore((s) => s.setHasEnteredExperience);
  const setMuted = useSceneStore((s) => s.setMuted);
  const setMusicEnabled = useSceneStore((s) => s.setMusicEnabled);
  const triggerWave = useSceneStore((s) => s.triggerWave);

  const [percent, setPercent] = useState(0);
  const [readyToEnter, setReadyToEnter] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    let current = 0;
    const interval = window.setInterval(() => {
      const ready =
        useSceneStore.getState().canvasReady ||
        useSceneStore.getState().webglFailed;
      const ceiling = ready ? 100 : 88;
      if (current < ceiling) {
        current = Math.min(ceiling, current + (ready ? 7 : 4));
        setPercent(current);
      }

      if (current >= 100 && ready) {
        window.clearInterval(interval);
        setReadyToEnter(true);
      }
    }, 28);

    const failsafe = window.setTimeout(() => {
      useSceneStore.getState().setCanvasReady(true);
    }, 2400);

    return () => {
      window.clearInterval(interval);
      window.clearTimeout(failsafe);
    };
  }, [canvasReady, webglFailed]);

  const handleEnter = (withAudio: boolean) => {
    if (exiting) return;
    setExiting(true);
    setHasEnteredExperience(true);

    if (withAudio) {
      setMuted(false);
      setMusicEnabled(true);
      void unlockAdaptiveAudio();
    } else {
      setMuted(true);
      setMusicEnabled(false);
    }

    window.setTimeout(
      () => {
        setPreloaderDone(true);
        window.setTimeout(() => {
          triggerWave();
          if (withAudio) {
            const lang = useSceneStore.getState().language;
            const introScript =
              lang === 'ta'
                ? PORTFOLIO_PROFILE.spokenIntroTa
                : PORTFOLIO_PROFILE.spokenIntro;
            void speakRobotText(introScript, {
              language: lang,
              isIntro: true,
              caption: introScript,
            });
          }
        }, 450);
      },
      prefersReducedMotion ? 100 : 540,
    );
  };

  if (preloaderDone) return null;

  return (
    <div
      data-no-robot-click="true"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--bg-primary)] px-6 transition-transform duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] ${
        exiting ? '-translate-y-full' : 'translate-y-0'
      }`}
    >
      <div className="flex w-full max-w-sm flex-col items-center text-center">
        {!readyToEnter ? (
          <div className="flex w-64 flex-col items-center gap-4">
            <div className="flex w-full items-baseline justify-between">
              <span className="font-mono-tech text-[11px] tracking-[0.22em] text-[var(--text-muted)]">
                SB // STUDIO INIT
              </span>
              <span className="font-mono-tech text-2xl font-medium tabular-nums text-[var(--text-primary)]">
                {String(percent).padStart(2, '0')}%
              </span>
            </div>

            <div className="h-[1px] w-full overflow-hidden bg-[var(--glass-border)]">
              <div
                className="h-full bg-[var(--accent)] transition-[width] duration-75 ease-out"
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-5 animate-[fadeIn_0.4s_ease-out]">
            {/* Pulsing cyan studio readiness indicator */}
            <div className="relative flex h-14 w-14 items-center justify-center rounded-full border border-[var(--accent)]/40 bg-[var(--accent)]/10">
              <span className="absolute inset-0 rounded-full border border-[var(--accent)]/40 animate-ping opacity-30" />
              <span className="font-display text-sm font-bold text-[var(--accent)]">
                SB.
              </span>
            </div>

            <div>
              <p className="font-mono-tech text-[11px] tracking-[0.22em] text-[var(--accent)]">
                100% // STUDIO READY
              </p>
              <h2 className="font-display mt-2 text-2xl font-semibold text-[var(--text-primary)]">
                {language === 'ta'
                  ? 'சிவகார்த்திக் 3D போர்ட்ஃபோலியோ'
                  : 'Sivakarthik 3D Studio'}
              </h2>
            </div>

            {/* Primary glowing Enter with Voice & Audio CTA */}
            <button
              type="button"
              onClick={() => handleEnter(true)}
              className="inline-flex items-center gap-2.5 rounded-full bg-[var(--accent)] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_0_28px_rgba(56,189,248,0.42)] transition-all hover:scale-[1.02] hover:opacity-95 active:scale-95 cursor-pointer"
            >
              <Volume2 className="h-4 w-4" />
              <span>
                {language === 'ta'
                  ? 'குரல் & இசையுடன் நுழையவும்'
                  : 'Enter with Voice & Audio'}
              </span>
            </button>

            {/* Secondary Enter silently link */}
            <button
              type="button"
              onClick={() => handleEnter(false)}
              className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] underline-offset-4 transition-colors hover:text-[var(--text-primary)] hover:underline cursor-pointer"
            >
              <VolumeX className="h-3.5 w-3.5" />
              <span>
                {language === 'ta' ? 'ஒலியின்றி நுழையவும்' : 'Enter silently'}
              </span>
            </button>

            {/* Language Selector EN | தமிழ் */}
            <div className="glass-surface mt-1 inline-flex items-center rounded-full p-1">
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`rounded-full px-3.5 py-1 font-mono-tech text-xs transition-colors cursor-pointer ${
                  language === 'en'
                    ? 'bg-[var(--accent)] text-white'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLanguage('ta')}
                className={`rounded-full px-3.5 py-1 font-tamil text-xs transition-colors cursor-pointer ${
                  language === 'ta'
                    ? 'bg-[var(--accent)] text-white'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                தமிழ்
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
