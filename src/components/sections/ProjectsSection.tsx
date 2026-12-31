import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronDown, ChevronUp, Info, Search } from 'lucide-react';
import {
  ALL_PROJECTS,
  STATUS_FILTER_TABS,
  type ProjectItem,
  type StatusFilterTab,
} from '../../data/portfolio';
import { ProjectCard } from '../ui/ProjectCard';

gsap.registerPlugin(ScrollTrigger);

type CatalogSubTab =
  | 'All Concepts'
  | 'AI & Sustainability (16–25)'
  | 'Software Engineering (26–35)'
  | 'Robotics & HRI / KAIST URP (36–38)';

const CATALOG_TABS: CatalogSubTab[] = [
  'All Concepts',
  'AI & Sustainability (16–25)',
  'Software Engineering (26–35)',
  'Robotics & HRI / KAIST URP (36–38)',
];

function matchesStatusTab(p: ProjectItem, tab: StatusFilterTab): boolean {
  if (tab === 'All') return true;
  if (tab === 'Core 6 (Germany 2028)') return p.tier === 'core';
  if (tab === 'Active / Implemented') {
    return (
      p.status === 'Competition / Practical Implementation' ||
      p.status === 'Research / Active Development' ||
      p.status === 'Research / Development' ||
      p.status === 'Community Implementation' ||
      p.status === 'Cybersecurity Research'
    );
  }
  if (tab === 'Academic / Course') {
    return (
      p.status === 'Academic Case Study' ||
      p.status === 'Course Project Concept'
    );
  }
  return (
    p.status === 'Proposed Concept' ||
    p.status === 'Research Concept' ||
    p.status === 'Research Direction / Proposed'
  );
}

export function ProjectsSection({
  prefersReducedMotion = false,
}: {
  prefersReducedMotion?: boolean;
}) {
  const [statusTab, setStatusTab] = useState<StatusFilterTab>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [archiveExpanded, setArchiveExpanded] = useState(true);
  const [catalogTab, setCatalogTab] = useState<CatalogSubTab>('All Concepts');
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

  const filteredAll = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_PROJECTS.filter((p) => {
      if (!matchesStatusTab(p, statusTab)) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.shortTitle.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.status.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.techStack.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, statusTab]);

  const coreProjects = useMemo(
    () => filteredAll.filter((p) => p.tier === 'core'),
    [filteredAll],
  );
  const activeProjects = useMemo(
    () => filteredAll.filter((p) => p.tier === 'active'),
    [filteredAll],
  );
  const catalogProjects = useMemo(() => {
    const base = filteredAll.filter((p) => p.tier === 'catalog');
    if (catalogTab === 'AI & Sustainability (16–25)') {
      return base.filter((p) => p.number >= 16 && p.number <= 25);
    }
    if (catalogTab === 'Software Engineering (26–35)') {
      return base.filter((p) => p.number >= 26 && p.number <= 35);
    }
    if (catalogTab === 'Robotics & HRI / KAIST URP (36–38)') {
      return base.filter((p) => p.number >= 36 && p.number <= 38);
    }
    return base;
  }, [catalogTab, filteredAll]);

  const headingWords =
    '38 research systems, hardware builds & concept explorations anchored by 6 Core 2028 MS pillars.'.split(
      ' ',
    );

  return (
    <section
      data-section="projects"
      className="pointer-events-none relative mx-auto flex min-h-screen w-full max-w-7xl items-start px-6 pt-56 pb-24 sm:px-12 md:pt-28 md:pb-28"
    >
      {/* Right-shifted container leaving left companion slot clear for the 3D robot on md+ */}
      <div className="pointer-events-auto ml-auto w-full md:w-[68%]">
        <div className="max-w-3xl">
          <p className="font-mono-tech text-xs tracking-[0.2em] text-[var(--accent)]">
            03 // 38-PROJECT RESEARCH ARCHIVE &amp; 2028 MS DOSSIER
          </p>
          <h2
            ref={headingRef}
            className="font-display mt-3 text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl"
          >
            {headingWords.map((word, idx) => (
              <span
                key={idx}
                className="inline-block overflow-hidden align-bottom mr-[0.24em]"
              >
                <span className="split-word inline-block">{word}</span>
              </span>
            ))}
          </h2>
        </div>

        {/* Status Filter Bar + Live Search */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {STATUS_FILTER_TABS.map((tab) => {
              const isActive = statusTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusTab(tab)}
                  className={`rounded-full px-3 py-1.5 font-mono-tech text-[11px] transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[var(--accent)] text-white shadow-[0_0_16px_rgba(56,189,248,0.25)]'
                      : 'glass-surface text-[var(--text-secondary)] hover:border-[var(--glass-border-hover)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          <div className="glass-surface flex items-center gap-2 rounded-full px-3.5 py-1.5 sm:w-64">
            <Search className="h-3.5 w-3.5 text-[var(--accent)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search 38 projects..."
              aria-label="Search all 38 projects"
              className="w-full bg-transparent text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
            />
          </div>
        </div>

        {filteredAll.length === 0 && (
          <div className="glass-surface mt-8 rounded-2xl p-8 text-center text-sm text-[var(--text-secondary)]">
            No projects match that filter/search combination.
          </div>
        )}

        {/* TIER 1: 6 Core Priority Research Projects */}
        {coreProjects.length > 0 && (
          <div className="mt-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono-tech text-xs tracking-[0.16em] text-[var(--accent)]">
                TIER 1 // 6 CORE PRIORITY RESEARCH PROJECTS (GERMANY 2028)
              </span>
              <span className="font-mono-tech text-[10px] text-[var(--text-muted)]">
                LIVE 3D MODELS · HOVER FOR DETAILS
              </span>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {coreProjects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  prefersReducedMotion={prefersReducedMotion}
                />
              ))}
            </div>
          </div>
        )}

        {/* TIER 2: Active, Course, Case Study & Community Projects (7-15) */}
        {activeProjects.length > 0 && (
          <div className="mt-12">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono-tech text-xs tracking-[0.16em] text-[var(--accent)]">
                TIER 2 // ACTIVE, COURSE, CASE STUDY &amp; COMMUNITY (7–15)
              </span>
              <span className="font-mono-tech text-[10px] text-[var(--text-muted)]">
                {activeProjects.length} ENTRIES
              </span>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {activeProjects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  prefersReducedMotion={prefersReducedMotion}
                />
              ))}
            </div>
          </div>
        )}

        {/* TIER 3: Collapsible / Tabbed Concept Archive (16-38) */}
        {(catalogProjects.length > 0 || statusTab === 'All') && (
          <div className="mt-12">
            <div className="glass-surface rounded-2xl p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="font-mono-tech text-xs tracking-[0.16em] text-[var(--accent)]">
                    TIER 3 // CONCEPT ARCHIVE &amp; PROPOSED IDEAS (16–38)
                  </span>
                  <h3 className="font-display mt-1 text-lg font-semibold text-[var(--text-primary)]">
                    Exploratory Research Lab &amp; Concept Archive (Not Yet Implemented)
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setArchiveExpanded((prev) => !prev)}
                  className="theme-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono-tech text-xs cursor-pointer"
                >
                  <span>{archiveExpanded ? 'Collapse' : 'Expand'} ({catalogProjects.length})</span>
                  {archiveExpanded ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>

              {/* Honest Academic Disclaimer Badge */}
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-400/25 bg-amber-400/8 px-3 py-2 text-[11px] text-[var(--text-secondary)]">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                <span>
                  Consolidated research &amp; idea inventory — items marked Proposed/Concept are exploratory directions, not claimed completed implementations.
                </span>
              </div>

              {archiveExpanded && (
                <>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {CATALOG_TABS.map((sub) => (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => setCatalogTab(sub)}
                        className={`rounded-full px-3 py-1 font-mono-tech text-[10px] transition-colors cursor-pointer ${
                          catalogTab === sub
                            ? 'bg-[var(--accent)] text-white'
                            : 'theme-pill text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {sub}
                      </button>
                    ))}
                  </div>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {catalogProjects.map((project) => (
                      <ProjectCard
                        key={project.id}
                        project={project}
                        prefersReducedMotion={prefersReducedMotion}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
