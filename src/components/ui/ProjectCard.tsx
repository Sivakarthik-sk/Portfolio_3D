import { useState, type MouseEvent } from 'react';
import { ArrowUpRight, Box, Cpu, Shield, Sparkles } from 'lucide-react';
import type { ProjectItem, ProjectStatus } from '../../data/portfolio';
import { useIsMobile } from '../../hooks/useIsMobile';
import { useSceneStore } from '../../store/useSceneStore';
import { ProjectModel3D } from '../canvas/ProjectModel3D';
import { SharedView } from '../canvas/SharedView';

export function getStatusBadgeStyle(status: ProjectStatus): string {
  if (
    status === 'Competition / Practical Implementation' ||
    status === 'Community Implementation'
  ) {
    return 'border-emerald-500/35 bg-emerald-500/12 text-emerald-400';
  }
  if (
    status === 'Research / Active Development' ||
    status === 'Research / Development' ||
    status === 'Cybersecurity Research'
  ) {
    return 'border-sky-400/35 bg-sky-400/12 text-sky-400';
  }
  if (
    status === 'Academic Case Study' ||
    status === 'Course Project Concept'
  ) {
    return 'border-violet-400/35 bg-violet-400/12 text-violet-400';
  }
  return 'border-amber-400/35 bg-amber-400/12 text-amber-400';
}

interface ProjectCardProps {
  project: ProjectItem;
  prefersReducedMotion: boolean;
}

export function ProjectCard({
  project,
  prefersReducedMotion,
}: ProjectCardProps) {
  const { isMobile } = useIsMobile();
  const setSelectedProjectId = useSceneStore((s) => s.setSelectedProjectId);

  const [hovered, setHovered] = useState(false);
  const [spotlight, setSpotlight] = useState({ x: 50, y: 50 });
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const isCore = project.tier === 'core';
  // Core 6 mount live 3D <SharedView> continuously; Tier 2 & 3 mount 3D <SharedView> on hover (desktop)
  const showLive3D = isCore || (hovered && !isMobile);

  const handleMouseMove = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(rect.width, 1);
    const ny = (e.clientY - rect.top) / Math.max(rect.height, 1);
    setSpotlight({ x: nx * 100, y: ny * 100 });

    if (!prefersReducedMotion && !isMobile) {
      setTilt({ rx: -(ny - 0.5) * 9, ry: (nx - 0.5) * 9 });
    }
  };

  const handleMouseEnter = () => {
    setHovered(true);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    setTilt({ rx: 0, ry: 0 });
  };

  const visibleStack = project.techStack.slice(0, 4);
  const extraCount = Math.max(0, project.techStack.length - 4);

  return (
    <button
      type="button"
      onClick={() => setSelectedProjectId(project.id)}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(950px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(0)`,
      }}
      className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[var(--glass-border)] bg-transparent text-left transition-all duration-300 ease-out hover:border-[var(--glass-border-hover)] cursor-pointer ${
        isCore ? 'min-h-[370px]' : 'min-h-[250px]'
      }`}
    >
      {/* Top Header Strip (frosted) */}
      <div className="glass-surface relative z-10 flex w-full items-start justify-between gap-2 border-b border-[var(--glass-border)] px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-mono-tech text-[11px] font-medium text-[var(--accent)]">
            #{String(project.number).padStart(2, '0')}
          </span>
          <span
            className={`rounded-full border px-2 py-0.5 font-mono-tech text-[9px] font-medium ${getStatusBadgeStyle(
              project.status,
            )}`}
          >
            {project.status}
          </span>
        </div>
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--glass-border)] text-[var(--text-secondary)] transition-colors group-hover:border-[var(--glass-border-hover)] group-hover:text-[var(--accent)]">
          <ArrowUpRight className="h-3.5 w-3.5" />
        </span>
      </div>

      {/* 3D Preview Window: 100% transparent DOM slot so z-10 <SharedView> renders unobstructed */}
      <div
        className={`relative z-10 w-full overflow-hidden bg-transparent ${
          isCore ? 'h-40 sm:h-44' : 'h-24 sm:h-28'
        }`}
      >
        {showLive3D ? (
          <SharedView
            className="h-full w-full"
            fov={36}
            clearColor="#0b101b"
            clearAlpha={0.94}
          >
            <ProjectModel3D
              modelType={project.modelType}
              accentColor={project.accentColor}
              hovered={hovered}
              indexNumber={project.number}
            />
          </SharedView>
        ) : (
          <div className="flex h-full w-full items-center justify-between bg-[var(--pill-bg)] px-4">
            <div className="flex items-center gap-2.5">
              <span
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--glass-border)]"
                style={{ color: project.accentColor }}
              >
                {project.category.includes('Cyber') ? (
                  <Shield className="h-4 w-4" />
                ) : project.category.includes('Robotics') ? (
                  <Cpu className="h-4 w-4" />
                ) : (
                  <Box className="h-4 w-4" />
                )}
              </span>
              <div>
                <div className="font-mono-tech text-[10px] text-[var(--text-muted)]">
                  3D MODEL READY
                </div>
                <div className="font-mono-tech text-[10px] text-[var(--accent)]">
                  Hover or tap for 3D
                </div>
              </div>
            </div>
            <Sparkles className="h-4 w-4 text-[var(--text-muted)]" />
          </div>
        )}
      </div>

      {/* Bottom Frosted Card Body */}
      <div className="glass-surface relative z-10 flex flex-1 flex-col justify-between border-t border-[var(--glass-border)] p-4 sm:p-5">
        {/* Pointer-following radial glare sheen on body */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: hovered ? 1 : 0,
            background: `radial-gradient(320px circle at ${spotlight.x}% ${spotlight.y}%, rgba(56, 189, 248, 0.14), transparent 64%)`,
          }}
        />

        <div className="relative z-10">
          <div className="font-mono-tech text-[10px] tracking-wider text-[var(--text-muted)] uppercase">
            {project.category}
          </div>
          <h3
            className={`font-display mt-1 font-semibold tracking-tight text-[var(--text-primary)] ${
              isCore ? 'text-lg sm:text-xl' : 'text-base'
            }`}
          >
            {project.shortTitle}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
            {project.summary}
          </p>
        </div>

        <div className="relative z-10 mt-3 flex flex-wrap items-center gap-1.5 border-t border-[var(--glass-border)] pt-3">
          {visibleStack.map((tech) => (
            <span
              key={tech}
              className="theme-pill font-mono-tech rounded-full px-2 py-0.5 text-[10px]"
            >
              {tech}
            </span>
          ))}
          {extraCount > 0 && (
            <span className="font-mono-tech text-[10px] text-[var(--accent)]">
              +{extraCount}
            </span>
          )}
        </div>
      </div>

      {/* Smooth Opaque-Frosted Hover Detail Overlay */}
      <div
        style={{ background: 'var(--hover-overlay-bg)' }}
        className={`pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col justify-between rounded-2xl border-t border-[var(--glass-border-hover)] p-4 backdrop-blur-xl transition-all duration-300 ${
          hovered
            ? 'translate-y-0 opacity-100'
            : 'translate-y-4 opacity-0'
        }`}
      >
        <div>
          <div className="flex items-center justify-between gap-2">
            <span
              className={`rounded-full border px-2 py-0.5 font-mono-tech text-[9px] font-medium ${getStatusBadgeStyle(
                project.status,
              )}`}
            >
              {project.status}
            </span>
            <span className="font-mono-tech text-[10px] text-[var(--text-muted)]">
              #{String(project.number).padStart(2, '0')}
            </span>
          </div>

          <h4 className="font-display mt-2 text-sm font-semibold text-[var(--text-primary)] line-clamp-1">
            {project.shortTitle}
          </h4>

          <ul className="mt-2 space-y-1">
            {project.details.slice(0, 3).map((bullet, i) => (
              <li
                key={i}
                className="flex items-start gap-1.5 text-[11px] leading-snug text-[var(--text-secondary)]"
              >
                <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-[var(--accent)]" />
                <span className="line-clamp-2">{bullet}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-[var(--glass-border)] pt-2">
          <span className="font-mono-tech text-[10px] text-[var(--accent)]">
            Click for Interactive 3D &amp; Full Brief →
          </span>
        </div>
      </div>
    </button>
  );
}
