import { useEffect, useRef, useState, type MouseEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import {
  PROJECT_FILTERS,
  SELECTED_PROJECTS,
  type ProjectFilterCategory,
  type ProjectItem,
} from '../../data/portfolio';
import { useSceneStore } from '../../store/useSceneStore';

gsap.registerPlugin(ScrollTrigger);

function ProjectCard({
  project,
  prefersReducedMotion,
}: {
  project: ProjectItem;
  prefersReducedMotion: boolean;
}) {
  const setSelectedProjectId = useSceneStore((s) => s.setSelectedProjectId);
  const [spotlight, setSpotlight] = useState({ x: 50, y: 50, active: false });
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMouseMove = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(rect.width, 1);
    const ny = (e.clientY - rect.top) / Math.max(rect.height, 1);

    setSpotlight({ x: nx * 100, y: ny * 100, active: true });

    if (!prefersReducedMotion) {
      // Subtle ±6deg 3D perspective tilt
      const ry = (nx - 0.5) * 12;
      const rx = -(ny - 0.5) * 12;
      setTilt({ rx, ry });
    }
  };

  const handleMouseLeave = () => {
    setSpotlight((prev) => ({ ...prev, active: false }));
    setTilt({ rx: 0, ry: 0 });
  };

  return (
    <button
      type="button"
      onClick={() => setSelectedProjectId(project.id)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(0)`,
      }}
      className="glass-surface group relative flex flex-col justify-between overflow-hidden rounded-2xl p-6 text-left transition-all duration-300 ease-out hover:border-[var(--glass-border-hover)] cursor-pointer"
    >
      {/* Pointer-following glossy glare sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: spotlight.active ? 1 : 0,
          background: `radial-gradient(380px circle at ${spotlight.x}% ${spotlight.y}%, rgba(56, 189, 248, 0.16), transparent 64%)`,
        }}
      />

      <div className="relative z-10">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono-tech text-xs text-[var(--accent)]">
            {project.index} // {project.category.toUpperCase()}
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--glass-border)] text-[var(--text-secondary)] transition-all duration-300 group-hover:border-[var(--glass-border-hover)] group-hover:text-[var(--accent)]">
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>

        <h3 className="font-display mt-4 text-xl font-semibold tracking-tight text-[var(--text-primary)]">
          {project.title}
        </h3>
        <p className="mt-1.5 text-sm font-medium text-[var(--text-secondary)]">
          {project.subtitle}
        </p>
        <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
          {project.summary}
        </p>
      </div>

      <div className="relative z-10 mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--glass-border)] pt-4">
        <div className="flex flex-wrap gap-1.5">
          {project.stack.slice(0, 4).map((tech) => (
            <span
              key={tech}
              className="theme-pill font-mono-tech rounded-full px-2.5 py-0.5 text-[11px]"
            >
              {tech}
            </span>
          ))}
        </div>

        <span className="font-mono-tech text-[11px] text-[var(--accent)] opacity-80 group-hover:opacity-100">
          INSPECT →
        </span>
      </div>
    </button>
  );
}

export function ProjectsSection({
  prefersReducedMotion = false,
}: {
  prefersReducedMotion?: boolean;
}) {
  const [activeFilter, setActiveFilter] = useState<ProjectFilterCategory>('All');
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!headingRef.current || prefersReducedMotion) return;
    const words = headingRef.current.querySelectorAll('.split-word');
    const anim = gsap.fromTo(
      words,
      { y: 20, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.6,
        stagger: 0.04,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: headingRef.current,
          start: 'top 85%',
          once: true,
        },
      },
    );
    return () => {
      anim.scrollTrigger?.kill();
      anim.kill();
    };
  }, [prefersReducedMotion]);

  const filteredProjects =
    activeFilter === 'All'
      ? SELECTED_PROJECTS
      : SELECTED_PROJECTS.filter((p) => p.filterGroups.includes(activeFilter));

  const headingWords =
    'Production architectures across autonomy, multi-agent AI, and cyber defense.'.split(
      ' ',
    );

  return (
    <section
      data-section="projects"
      className="pointer-events-none relative mx-auto flex min-h-screen w-full max-w-7xl items-center px-6 pt-52 pb-24 sm:px-12 md:pt-28 md:pb-28"
    >
      {/* Right-shifted container leaving left companion slot clear for the 3D robot on md+ */}
      <div className="pointer-events-auto ml-auto w-full md:w-[66%]">
        <div className="max-w-2xl">
          <p className="font-mono-tech text-xs tracking-[0.2em] text-[var(--accent)]">
            03 // SELECTED ENGINEERING SYSTEMS
          </p>
          <h2
            ref={headingRef}
            className="font-display mt-3 text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl"
          >
            {headingWords.map((word, idx) => (
              <span key={idx} className="inline-block overflow-hidden align-bottom mr-[0.24em]">
                <span className="split-word inline-block">{word}</span>
              </span>
            ))}
          </h2>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-6 flex flex-wrap gap-2">
          {PROJECT_FILTERS.map((filter) => {
            const isActive = activeFilter === filter;
            return (
              <button
                key={filter}
                type="button"
                onClick={() => setActiveFilter(filter)}
                className={`rounded-full px-3.5 py-1.5 font-mono-tech text-xs transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[var(--accent)] text-white shadow-[0_0_16px_rgba(56,189,248,0.25)]'
                    : 'glass-surface text-[var(--text-secondary)] hover:border-[var(--glass-border-hover)] hover:text-[var(--text-primary)]'
                }`}
              >
                {filter}
              </button>
            );
          })}
        </div>

        <div className="mt-7 grid gap-5 md:grid-cols-2">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              prefersReducedMotion={prefersReducedMotion}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
