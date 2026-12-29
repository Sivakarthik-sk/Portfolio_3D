import { useEffect, useState } from 'react';
import { useSceneStore } from '../../store/useSceneStore';

interface PreloaderProps {
  prefersReducedMotion: boolean;
}

export function Preloader({ prefersReducedMotion }: PreloaderProps) {
  const canvasReady = useSceneStore((s) => s.canvasReady);
  const webglFailed = useSceneStore((s) => s.webglFailed);
  const preloaderDone = useSceneStore((s) => s.preloaderDone);
  const setPreloaderDone = useSceneStore((s) => s.setPreloaderDone);
  const triggerWave = useSceneStore((s) => s.triggerWave);

  const [percent, setPercent] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    let current = 0;
    const interval = window.setInterval(() => {
      const ready =
        useSceneStore.getState().canvasReady ||
        useSceneStore.getState().webglFailed;
      const ceiling = ready ? 100 : 88;
      if (current < ceiling) {
        current = Math.min(ceiling, current + (ready ? 6 : 4));
        setPercent(current);
      }

      if (current >= 100 && ready) {
        window.clearInterval(interval);
        setExiting(true);
        window.setTimeout(
          () => {
            setPreloaderDone(true);
            window.setTimeout(() => {
              triggerWave();
            }, 600);
          },
          prefersReducedMotion ? 100 : 580,
        );
      }
    }, 28);

    const failsafe = window.setTimeout(() => {
      useSceneStore.getState().setCanvasReady(true);
    }, 2400);

    return () => {
      window.clearInterval(interval);
      window.clearTimeout(failsafe);
    };
  }, [canvasReady, webglFailed, prefersReducedMotion, setPreloaderDone, triggerWave]);

  if (preloaderDone) return null;

  return (
    <div
      data-no-robot-click="true"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--bg-primary)] transition-transform duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] ${
        exiting ? '-translate-y-full' : 'translate-y-0'
      }`}
    >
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
    </div>
  );
}
