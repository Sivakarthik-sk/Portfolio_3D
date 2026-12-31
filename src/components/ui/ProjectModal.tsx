import { useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Code2,
  Compass,
  Layers,
  RotateCcw,
  X,
} from 'lucide-react';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { ALL_PROJECTS } from '../../data/portfolio';
import { useSceneStore } from '../../store/useSceneStore';
import { ProjectModel3D } from '../canvas/ProjectModel3D';
import { getStatusBadgeStyle } from './ProjectCard';

export function ProjectModal() {
  const selectedProjectId = useSceneStore((s) => s.selectedProjectId);
  const setSelectedProjectId = useSceneStore((s) => s.setSelectedProjectId);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const [autoRotate, setAutoRotate] = useState(true);

  const currentIdx = ALL_PROJECTS.findIndex((p) => p.id === selectedProjectId);
  const project = currentIdx >= 0 ? ALL_PROJECTS[currentIdx] : undefined;

  const goPrev = () => {
    if (currentIdx < 0) return;
    const prev =
      ALL_PROJECTS[(currentIdx - 1 + ALL_PROJECTS.length) % ALL_PROJECTS.length];
    setSelectedProjectId(prev.id);
  };

  const goNext = () => {
    if (currentIdx < 0) return;
    const next = ALL_PROJECTS[(currentIdx + 1) % ALL_PROJECTS.length];
    setSelectedProjectId(next.id);
  };

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedProjectId(null);
      } else if (e.key === 'ArrowLeft') {
        goPrev();
      } else if (e.key === 'ArrowRight') {
        goNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentIdx, project, setSelectedProjectId]);

  if (!project) return null;

  return (
    <div
      data-no-robot-click="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm sm:p-6"
      onClick={() => setSelectedProjectId(null)}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="glass-elevated relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-y-auto rounded-3xl border border-[var(--glass-border)] p-5 sm:p-7"
      >
        {/* Top Bar with Prev/Next + Close */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--glass-border)] pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono-tech text-xs text-[var(--accent)]">
              ENTRY #{String(project.number).padStart(2, '0')} / 38
            </span>
            <span
              className={`rounded-full border px-2.5 py-0.5 font-mono-tech text-[10px] font-medium ${getStatusBadgeStyle(
                project.status,
              )}`}
            >
              {project.status}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous project"
              title="Previous (Left Arrow)"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--glass-border)] text-[var(--text-secondary)] hover:border-[var(--glass-border-hover)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next project"
              title="Next (Right Arrow)"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--glass-border)] text-[var(--text-secondary)] hover:border-[var(--glass-border-hover)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setSelectedProjectId(null)}
              aria-label="Close project detail"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--glass-border)] text-[var(--text-secondary)] hover:border-[var(--glass-border-hover)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Interactive Draggable 3D Model Viewer */}
        <div className="relative mt-4 h-56 w-full shrink-0 overflow-hidden rounded-2xl border border-[var(--glass-border)] bg-[#0b101b]/90 sm:h-64">
          <Canvas
            dpr={[1, 1.5]}
            camera={{ position: [0, 0.45, 3.2], fov: 38 }}
            gl={{ antialias: true, alpha: true }}
          >
            <ProjectModel3D
              modelType={project.modelType}
              accentColor={project.accentColor}
              hovered
              indexNumber={project.number}
            />
            <OrbitControls
              ref={controlsRef}
              enableZoom={false}
              enablePan={false}
              autoRotate={autoRotate}
              autoRotateSpeed={1.8}
            />
          </Canvas>

          <div className="pointer-events-none absolute top-3 left-3 rounded-full border border-[var(--glass-border)] bg-[var(--glass-elevated-bg)] px-2.5 py-1 font-mono-tech text-[10px] text-[var(--text-secondary)]">
            DRAG TO ORBIT 3D MODEL
          </div>

          <div className="absolute right-3 bottom-3 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setAutoRotate((prev) => !prev)}
              className="rounded-full border border-[var(--glass-border)] bg-[var(--glass-elevated-bg)] px-2.5 py-1 font-mono-tech text-[10px] text-[var(--accent)] cursor-pointer"
            >
              {autoRotate ? 'Auto-Spin: ON' : 'Auto-Spin: OFF'}
            </button>
            <button
              type="button"
              onClick={() => controlsRef.current?.reset()}
              aria-label="Reset 3D view"
              title="Reset view"
              className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--glass-border)] bg-[var(--glass-elevated-bg)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          </div>
        </div>

        {/* Title & Summary */}
        <div className="mt-5 font-mono-tech text-[11px] text-[var(--text-muted)] uppercase">
          {project.category} · {project.tier === 'core' ? 'CORE 6 PILLAR' : project.tier === 'active' ? 'TIER 2' : 'CONCEPT ARCHIVE'}
        </div>
        <h3
          id="project-modal-title"
          className="font-display mt-1.5 text-2xl font-semibold tracking-tight text-[var(--text-primary)]"
        >
          {project.title}
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
          {project.summary}
        </p>

        {project.relatedNote && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-3.5 py-2.5 text-xs text-[var(--text-primary)]">
            <Compass className="h-4 w-4 shrink-0 text-[var(--accent)]" />
            <span>{project.relatedNote}</span>
          </div>
        )}

        {/* Technical Details */}
        <div className="mt-6">
          <div className="flex items-center gap-2 font-mono-tech text-xs tracking-wider text-[var(--text-primary)]">
            <Layers className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>KEY TECHNICAL DETAILS</span>
          </div>
          <ul className="mt-3 space-y-2.5">
            {project.details.map((point, idx) => (
              <li
                key={idx}
                className="flex gap-3 rounded-xl border border-[var(--glass-border)] bg-[var(--pill-bg)] p-3 text-sm leading-relaxed text-[var(--text-secondary)]"
              >
                <span className="font-mono-tech text-xs text-[var(--accent)]">
                  0{idx + 1}
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Tech Stack */}
        <div className="mt-6">
          <div className="font-mono-tech text-xs tracking-wider text-[var(--text-muted)]">
            TECH STACK &amp; METHODOLOGY
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {project.techStack.map((tech) => (
              <span
                key={tech}
                className="theme-pill font-mono-tech rounded-full px-3 py-1 text-xs"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        {/* Footer GitHub Action */}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-[var(--glass-border)] pt-6 mt-8">
          <a
            href={project.githubUrl ?? 'https://github.com/Sivakarthik-sk'}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[var(--text-primary)] px-5 py-2.5 text-sm font-medium text-[var(--bg-primary)] transition-opacity hover:opacity-90"
          >
            <Code2 className="h-4 w-4" />
            <span>GitHub (Sivakarthik-sk)</span>
            <ArrowUpRight className="h-4 w-4" />
          </a>

          <span className="font-mono-tech text-[10px] text-[var(--text-muted)]">
            ← / → ARROWS TO CYCLE · ESC TO CLOSE
          </span>
        </div>
      </aside>
    </div>
  );
}
