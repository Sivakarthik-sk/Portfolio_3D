import { useEffect, useRef, useState, type PointerEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { FLAGSHIP_SHOWCASE } from '../../data/portfolio';
import { useIsMobile } from '../../hooks/useIsMobile';
import {
  DCCFSimulation3D,
  type DccfCameraPreset,
} from '../canvas/DCCFSimulation3D';
import { SharedView } from '../canvas/SharedView';

gsap.registerPlugin(ScrollTrigger);

interface FlagshipShowcaseSectionProps {
  prefersReducedMotion: boolean;
}

function getPhaseLabel(p: number): string {
  if (p < 0.22) return 'CRUISE';
  if (p < 0.4) return 'V2I AUTH';
  if (p < 0.58) return 'EXTENDING';
  if (p < 0.85) return 'CHARGING';
  return 'HANDOVER';
}

function getSegmentLabel(p: number): string {
  const idx = Math.min(5, Math.max(1, Math.floor(p * 5) + 1));
  return `SEG-0${idx} / 05`;
}

export function FlagshipShowcaseSection({
  prefersReducedMotion,
}: FlagshipShowcaseSectionProps) {
  const { isMobile } = useIsMobile();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const orbitDeltaRef = useRef({ yaw: 0, pitch: 0 });
  const dragRef = useRef<{ active: boolean; x: number; y: number }>({
    active: false,
    x: 0,
    y: 0,
  });

  const [displayProgress, setDisplayProgress] = useState(0);
  const [cameraPreset, setCameraPreset] = useState<DccfCameraPreset>('isometric');
  const [autoCruise, setAutoCruise] = useState(false);

  // Sync ScrollTrigger scrub 0 -> 1
  useEffect(() => {
    if (!wrapperRef.current) return;

    const trigger = ScrollTrigger.create({
      trigger: wrapperRef.current,
      start: 'top top',
      end: 'bottom bottom',
      scrub: prefersReducedMotion ? false : true,
      onUpdate: (self) => {
        if (!autoCruise) {
          progressRef.current = self.progress;
          setDisplayProgress(self.progress);
        }
      },
    });

    return () => {
      trigger.kill();
    };
  }, [autoCruise, prefersReducedMotion]);

  // Continuous Play/Pause cruise loop
  useEffect(() => {
    if (!autoCruise || prefersReducedMotion) return;
    let rafId = 0;
    let last = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) * 0.001);
      last = now;
      const next = (progressRef.current + dt * 0.11) % 1;
      progressRef.current = next;
      setDisplayProgress(next);
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [autoCruise, prefersReducedMotion]);

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    dragRef.current = { active: true, x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    dragRef.current.x = e.clientX;
    dragRef.current.y = e.clientY;
    orbitDeltaRef.current.yaw += dx * 0.0065;
    orbitDeltaRef.current.pitch = Math.max(
      -0.8,
      Math.min(0.9, orbitDeltaRef.current.pitch + dy * 0.005),
    );
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const phaseLabel = getPhaseLabel(displayProgress);
  const segLabel = getSegmentLabel(displayProgress);

  return (
    <section
      data-section="showcase"
      className="relative z-20 w-full bg-transparent"
    >
      <div ref={wrapperRef} className="relative h-[320vh] w-full">
        <div
          className="sticky top-0 h-screen w-full overflow-hidden"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
        >
          {/* Single Shared WebGL Context 3D Viewport */}
          <SharedView
            className="pointer-events-auto absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing"
            fov={40}
          >
            <DCCFSimulation3D
              progressRef={progressRef}
              cameraPreset={cameraPreset}
              orbitDeltaRef={orbitDeltaRef}
              isMobile={isMobile}
            />
          </SharedView>

          {/* Editorial Overlay & Interactive Camera / Playback Controls */}
          <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-between px-6 py-20 md:px-12 md:py-24">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="glass-surface pointer-events-auto max-w-xl rounded-2xl p-4 sm:p-5">
                <p className="font-mono-tech text-xs tracking-[0.2em] text-[var(--accent)] uppercase">
                  {FLAGSHIP_SHOWCASE.eyebrow}
                </p>
                <h2 className="font-display mt-2 text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl lg:text-4xl">
                  {FLAGSHIP_SHOWCASE.title}
                </h2>
                <p className="mt-2 max-w-lg text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                  {FLAGSHIP_SHOWCASE.subtitle}
                </p>
              </div>

              {/* Camera Preset Switcher + Play/Pause Cruise */}
              <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'isometric', label: 'Isometric Follow' },
                    { id: 'pantograph', label: 'Pantograph Close-Up' },
                    { id: 'topdown', label: 'Top-Down V2I' },
                  ] as const
                ).map((cam) => (
                  <button
                    key={cam.id}
                    type="button"
                    onClick={() => {
                      setCameraPreset(cam.id);
                      orbitDeltaRef.current = { yaw: 0, pitch: 0 };
                    }}
                    className={`rounded-full px-3 py-1.5 font-mono-tech text-[10px] transition-all cursor-pointer ${
                      cameraPreset === cam.id
                        ? 'bg-[var(--accent)] text-white shadow-[0_0_16px_rgba(56,189,248,0.3)]'
                        : 'glass-surface text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {cam.label}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => setAutoCruise((prev) => !prev)}
                  className="glass-surface inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono-tech text-[10px] text-[var(--accent)] hover:border-[var(--glass-border-hover)] cursor-pointer"
                  title="Toggle continuous highway cruise animation"
                >
                  {autoCruise ? (
                    <>
                      <Pause className="h-3 w-3" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3 w-3" />
                      <span>Play</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    orbitDeltaRef.current = { yaw: 0, pitch: 0 };
                  }}
                  aria-label="Reset camera orbit"
                  title="Reset camera angle"
                  className="glass-surface flex h-7 w-7 items-center justify-center rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                </button>
              </div>
            </div>

            {/* Bottom Callouts + Simulated Telemetry HUD */}
            <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              {/* Synchronized Kinetic Callout Card */}
              <div className="relative min-h-[145px] w-full max-w-md">
                {FLAGSHIP_SHOWCASE.beats.map((beat) => {
                  const [start, end] = beat.range;
                  const mid = (start + end) * 0.5;
                  const half = (end - start) * 0.5;
                  const dist = Math.abs(displayProgress - mid);
                  const rawOpacity =
                    dist < half ? Math.min(1, (1 - dist / half) * 1.85) : 0;
                  const translateY =
                    displayProgress < mid
                      ? (1 - rawOpacity) * 16
                      : (1 - rawOpacity) * -12;

                  return (
                    <div
                      key={beat.id}
                      style={{
                        opacity: rawOpacity,
                        transform: `translate3d(0, ${translateY}px, 0)`,
                        pointerEvents: rawOpacity > 0.2 ? 'auto' : 'none',
                      }}
                      className="glass-elevated absolute bottom-0 left-0 w-full rounded-2xl p-4 sm:p-5 transition-none"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-tech text-[10px] tracking-[0.14em] text-[var(--accent)]">
                          {beat.tag}
                        </span>
                        <span className="font-mono-tech text-[10px] text-[var(--text-secondary)]">
                          {beat.metric}
                        </span>
                      </div>
                      <h3 className="font-display mt-1.5 text-base font-semibold text-[var(--text-primary)] sm:text-lg">
                        {beat.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                        {beat.description}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Simulated Telemetry Readout HUD */}
              <div className="glass-elevated pointer-events-auto mb-14 grid grid-cols-2 gap-x-5 gap-y-2 rounded-2xl px-4 py-3 font-mono-tech text-[10px] sm:grid-cols-3 md:mb-0 md:mr-14">
                <div>
                  <div className="text-[var(--text-muted)]">PHASE</div>
                  <div className="font-semibold text-[var(--accent)]">
                    {phaseLabel}
                  </div>
                </div>
                <div>
                  <div className="text-[var(--text-muted)]">SPEED</div>
                  <div className="text-[var(--text-primary)]">
                    60 km/h cruise
                  </div>
                </div>
                <div>
                  <div className="text-[var(--text-muted)]">RAIL SEGMENT</div>
                  <div className="text-[var(--text-primary)]">{segLabel}</div>
                </div>
                <div>
                  <div className="text-[var(--text-muted)]">LINK</div>
                  <div className="text-[var(--text-primary)]">
                    CARLA + MATLAB Sim
                  </div>
                </div>
                <div className="col-span-2">
                  <div className="text-[var(--text-muted)]">POWER TARGET</div>
                  <div className="text-[var(--text-primary)]">
                    ~50 kW net / 54.26 kW grid ref. (sim)
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Slim vertical scroll-progress indicator on right edge */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-5 top-1/2 z-20 hidden -translate-y-1/2 flex-col items-center gap-3 md:flex"
          >
            <span className="font-mono-tech text-[10px] tracking-widest text-[var(--text-muted)]">
              {String(Math.round(displayProgress * 100)).padStart(2, '0')}%
            </span>
            <div className="relative h-36 w-[2px] overflow-hidden rounded-full bg-[var(--glass-border)]">
              <div
                className="absolute top-0 left-0 w-full rounded-full bg-[var(--accent)]"
                style={{ height: `${Math.max(4, displayProgress * 100)}%` }}
              />
            </div>
            <span className="font-mono-tech text-[10px] tracking-widest text-[var(--text-muted)]">
              DCCF
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
