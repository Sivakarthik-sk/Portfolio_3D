import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Award } from 'lucide-react';
import { AWARDS_AND_HONORS, RESEARCH_MILESTONES } from '../../data/portfolio';

gsap.registerPlugin(ScrollTrigger);

interface ResearchTimelineSectionProps {
  prefersReducedMotion: boolean;
}

export function ResearchTimelineSection({
  prefersReducedMotion,
}: ResearchTimelineSectionProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!containerRef.current || !lineRef.current || prefersReducedMotion) return;

    const anim = gsap.fromTo(
      lineRef.current,
      { scaleY: 0 },
      {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top 72%',
          end: 'bottom 68%',
          scrub: true,
        },
      },
    );

    return () => {
      anim.scrollTrigger?.kill();
      anim.kill();
    };
  }, [prefersReducedMotion]);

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

  const headingWords =
    'Peer-reviewed inquiry & international robotics engineering.'.split(' ');

  return (
    <section
      data-section="research"
      className="pointer-events-none relative mx-auto flex min-h-screen w-full max-w-7xl items-center px-6 pt-52 pb-24 sm:px-12 md:pt-28 md:pb-28"
    >
      {/* Left-aligned container leaving right companion space for the 3D robot on md+ */}
      <div className="pointer-events-auto w-full md:w-[58%]">
        <p className="font-mono-tech text-xs tracking-[0.2em] text-[var(--accent)]">
          04 // RESEARCH, PUBLICATIONS &amp; COMPETITIONS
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

        <div ref={containerRef} className="relative mt-10 pl-8 sm:pl-10">
          <div
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-[7px] w-[2px] bg-[var(--glass-border)]"
          />
          <div
            ref={lineRef}
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-[7px] w-[2px] origin-top bg-gradient-to-b from-[var(--accent)] via-[var(--accent-indigo)] to-[var(--accent)]"
          />

          <div className="space-y-5">
            {RESEARCH_MILESTONES.map((item) => (
              <article
                key={item.id}
                className="glass-surface relative rounded-2xl p-5 transition-colors duration-300 hover:border-[var(--glass-border-hover)] sm:p-6"
              >
                <span
                  aria-hidden="true"
                  className="absolute top-7 -left-[33px] h-3.5 w-3.5 rounded-full border-2 border-[var(--accent)] bg-[var(--bg-primary)] sm:-left-[41px]"
                />

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono-tech text-[11px] tracking-[0.14em] text-[var(--accent)]">
                    {item.tag} · {item.year}
                  </span>
                  <span className="font-mono-tech text-[11px] text-[var(--text-muted)]">
                    {item.venue}
                  </span>
                </div>

                <h3 className="font-display mt-2 text-lg font-semibold text-[var(--text-primary)] sm:text-xl">
                  {item.title}
                </h3>
                <p className="mt-0.5 text-xs font-medium text-[var(--accent-indigo)]">
                  {item.role}
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </div>

        {/* Awards, Honors & Certifications Horizontal Bento Strip */}
        <div className="mt-10">
          <div className="flex items-center gap-2 font-mono-tech text-xs tracking-[0.16em] text-[var(--accent)]">
            <Award className="h-3.5 w-3.5" />
            <span>AWARDS, HONORS &amp; MEMBERSHIPS</span>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {AWARDS_AND_HONORS.map((award) => (
              <div
                key={award.id}
                className="glass-surface rounded-2xl p-4 transition-colors duration-300 hover:border-[var(--glass-border-hover)]"
              >
                <div className="font-mono-tech text-[10px] tracking-[0.14em] text-[var(--accent)]">
                  {award.badge}
                </div>
                <div className="font-display mt-1.5 text-sm font-semibold text-[var(--text-primary)]">
                  {award.title}
                </div>
                <div className="mt-0.5 text-xs font-medium text-[var(--text-secondary)]">
                  {award.subtitle}
                </div>
                <div className="mt-1 text-[11px] text-[var(--text-muted)]">
                  {award.detail}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
