import { useEffect } from 'react';
import { ArrowUpRight, Code2, Layers, X } from 'lucide-react';
import { SELECTED_PROJECTS } from '../../data/portfolio';
import { useSceneStore } from '../../store/useSceneStore';

export function ProjectModal() {
  const selectedProjectId = useSceneStore((s) => s.selectedProjectId);
  const setSelectedProjectId = useSceneStore((s) => s.setSelectedProjectId);

  const project = SELECTED_PROJECTS.find((p) => p.id === selectedProjectId);

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedProjectId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, setSelectedProjectId]);

  if (!project) return null;

  return (
    <div
      data-no-robot-click="true"
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm"
      onClick={() => setSelectedProjectId(null)}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="glass-elevated relative flex h-full w-full max-w-xl flex-col overflow-y-auto border-l border-[var(--glass-border)] p-6 sm:p-10"
      >
        <div className="flex items-center justify-between border-b border-[var(--glass-border)] pb-5">
          <div className="flex items-center gap-3">
            <span className="font-mono-tech text-xs text-[var(--accent)]">
              CASE STUDY // {project.index}
            </span>
            <span className="rounded-full border border-[var(--glass-border)] px-2.5 py-0.5 text-[11px] text-[var(--text-secondary)]">
              {project.category}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSelectedProjectId(null)}
            aria-label="Close case study"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--glass-border)] text-[var(--text-secondary)] transition-colors hover:border-[var(--glass-border-hover)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <h3
          id="project-modal-title"
          className="font-display mt-6 text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl"
        >
          {project.title}
        </h3>
        <p className="mt-2 text-sm text-[var(--accent)]">{project.subtitle}</p>
        <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
          {project.summary}
        </p>

        {/* Key Metrics */}
        <div className="mt-7 grid grid-cols-3 gap-3">
          {project.metrics.map((metric) => (
            <div
              key={metric.label}
              className="rounded-xl border border-[var(--glass-border)] bg-[var(--pill-bg)] p-3.5"
            >
              <div className="font-mono-tech text-[10px] tracking-wider text-[var(--text-muted)] uppercase">
                {metric.label}
              </div>
              <div className="font-display mt-1 text-base font-semibold text-[var(--text-primary)] sm:text-lg">
                {metric.value}
              </div>
            </div>
          ))}
        </div>

        {/* Architecture Highlights */}
        <div className="mt-8">
          <div className="flex items-center gap-2 font-mono-tech text-xs tracking-wider text-[var(--text-primary)]">
            <Layers className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>ARCHITECTURE HIGHLIGHTS</span>
          </div>
          <ul className="mt-4 space-y-3">
            {project.architecture.map((point, idx) => (
              <li
                key={idx}
                className="flex gap-3 rounded-xl border border-[var(--glass-border)] bg-[var(--pill-bg)] p-3.5 text-sm leading-relaxed text-[var(--text-secondary)]"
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
        <div className="mt-8">
          <div className="font-mono-tech text-xs tracking-wider text-[var(--text-muted)]">
            SYSTEM STACK
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {project.stack.map((tech) => (
              <span
                key={tech}
                className="theme-pill font-mono-tech rounded-full px-3 py-1 text-xs"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        {/* Footer Action Links */}
        <div className="mt-auto flex flex-wrap items-center gap-3 pt-10">
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[var(--text-primary)] px-5 py-2.5 text-sm font-medium text-[var(--bg-primary)] transition-opacity hover:opacity-90"
          >
            <Code2 className="h-4 w-4" />
            <span>View Repository</span>
            <ArrowUpRight className="h-4 w-4" />
          </a>
          {project.demoUrl && (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[var(--glass-border)] px-5 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--glass-border-hover)]"
            >
              <span>Live Telemetry</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          )}
        </div>
      </aside>
    </div>
  );
}
