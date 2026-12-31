import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Compass, Cpu, ShieldCheck } from 'lucide-react';
import { ABOUT_CONTENT, ROAD_TO_GERMANY_2028 } from '../../data/portfolio';

gsap.registerPlugin(ScrollTrigger);

function AnimatedMetricValue({
  target,
  decimals = 0,
  fallback,
  active,
}: {
  target: number | null;
  decimals?: number;
  fallback: string;
  active: boolean;
}) {
  const [display, setDisplay] = useState(
    target !== null ? (0).toFixed(decimals) : fallback,
  );

  useEffect(() => {
    if (target === null) {
      setDisplay(fallback);
      return;
    }
    if (!active) return;

    let rafId = 0;
    const duration = 1100;
    const start = performance.now();

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = target * eased;
      if (decimals > 0) {
        setDisplay(current.toFixed(decimals));
      } else {
        setDisplay(
          target === 2026
            ? `IDC Robocon '${String(Math.round(current)).slice(-2)}`
            : target === 2028
              ? `Germany ${Math.round(current)}`
              : String(Math.round(current)),
        );
      }
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setDisplay(fallback);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [active, decimals, fallback, target]);

  return <>{display}</>;
}

export function AboutBentoSection({
  prefersReducedMotion = false,
}: {
  prefersReducedMotion?: boolean;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [metricsVisible, setMetricsVisible] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setMetricsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Kinetic staggered split-text reveal on heading
  useEffect(() => {
    if (!headingRef.current || prefersReducedMotion) return;
    const words = headingRef.current.querySelectorAll('.split-word');
    const anim = gsap.fromTo(
      words,
      { y: 22, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.65,
        stagger: 0.04,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: headingRef.current,
          start: 'top 84%',
          once: true,
        },
      },
    );
    return () => {
      anim.scrollTrigger?.kill();
      anim.kill();
    };
  }, [prefersReducedMotion]);

  const headingWords = ABOUT_CONTENT.heading.split(' ');

  return (
    <section
      ref={sectionRef}
      data-section="about"
      className="pointer-events-none relative mx-auto flex min-h-screen w-full max-w-7xl items-center px-6 pt-48 pb-24 sm:px-12 md:pt-28 md:pb-28"
    >
      {/* Left-aligned glassmorphic Bento leaving right 44% open for the 3D robot on md+ */}
      <div className="pointer-events-auto w-full md:w-[56%] lg:w-[54%]">
        <p className="font-mono-tech text-xs tracking-[0.2em] text-[var(--accent)]">
          {ABOUT_CONTENT.eyebrow}
        </p>

        <h2
          ref={headingRef}
          className="font-display mt-3 text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12]"
        >
          {headingWords.map((word, idx) => (
            <span key={idx} className="inline-block overflow-hidden align-bottom mr-[0.24em]">
              <span className="split-word inline-block">{word}</span>
            </span>
          ))}
        </h2>

        <div className="glass-surface mt-7 rounded-2xl p-6 sm:p-7">
          <div className="space-y-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {ABOUT_CONTENT.bioLines.map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>

          {/* Animated Count-Up Metrics Strip */}
          <div className="mt-7 grid grid-cols-2 gap-3 border-t border-[var(--glass-border)] pt-6 sm:grid-cols-4">
            {ABOUT_CONTENT.metrics.map((metric) => (
              <div key={metric.sublabel} className="space-y-1">
                <div className="font-display text-lg font-semibold text-[var(--text-primary)] sm:text-xl">
                  <AnimatedMetricValue
                    target={metric.value}
                    decimals={metric.decimals}
                    fallback={metric.displayLabel}
                    active={metricsVisible}
                  />
                </div>
                <div className="font-mono-tech text-[10px] leading-snug text-[var(--text-muted)]">
                  {metric.sublabel}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Categorized Tech Stack Bento Grid */}
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {ABOUT_CONTENT.stackCategories.map((cat) => (
            <div
              key={cat.title}
              className="glass-surface rounded-2xl p-4 transition-colors duration-300 hover:border-[var(--glass-border-hover)]"
            >
              <div className="font-mono-tech text-[11px] tracking-[0.14em] text-[var(--accent)] uppercase">
                {cat.title}
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {cat.items.map((item) => (
                  <span
                    key={item}
                    className="theme-pill rounded-full px-2.5 py-1 text-xs"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Infinite Kinetic Dual-Row Tech Stack Marquee (Pauses on hover) */}
        <div className="marquee-track glass-surface mt-4 overflow-hidden rounded-2xl py-3">
          <div className="flex w-max animate-marquee-left gap-3 px-3">
            {[...ABOUT_CONTENT.marqueeRowOne, ...ABOUT_CONTENT.marqueeRowOne].map(
              (item, idx) => (
                <span
                  key={`r1-${idx}`}
                  className="theme-pill inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 font-mono-tech text-[11px]"
                >
                  <Cpu className="h-3 w-3 text-[var(--accent)]" />
                  <span>{item}</span>
                </span>
              ),
            )}
          </div>
          <div className="mt-2 flex w-max animate-marquee-right gap-3 px-3">
            {[...ABOUT_CONTENT.marqueeRowTwo, ...ABOUT_CONTENT.marqueeRowTwo].map(
              (item, idx) => (
                <span
                  key={`r2-${idx}`}
                  className="theme-pill inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 font-mono-tech text-[11px]"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                  <span>{item}</span>
                </span>
              ),
            )}
          </div>
        </div>

        {/* Road to Germany 2028 Target Card */}
        <div className="glass-surface mt-4 rounded-2xl p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono-tech inline-flex items-center gap-1.5 text-[11px] tracking-[0.16em] text-[var(--accent)]">
              <Compass className="h-3.5 w-3.5" />
              <span>{ROAD_TO_GERMANY_2028.eyebrow}</span>
            </span>
            <span className="theme-pill rounded-full px-2.5 py-0.5 font-mono-tech text-[10px]">
              {ROAD_TO_GERMANY_2028.cohort}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-display text-base font-semibold text-[var(--text-primary)] sm:text-lg">
              {ROAD_TO_GERMANY_2028.universities}
            </h3>
          </div>

          <ul className="mt-2.5 space-y-1.5 text-xs text-[var(--text-secondary)]">
            {ROAD_TO_GERMANY_2028.tracks.map((track) => (
              <li key={track} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                <span>{track}</span>
              </li>
            ))}
          </ul>

          <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
            {ROAD_TO_GERMANY_2028.corePillarNote}
          </p>

          <div className="mt-3 flex items-start gap-2 rounded-xl border border-[var(--glass-border)] bg-[var(--pill-bg)] px-3 py-2 text-[11px] text-[var(--text-secondary)]">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
            <span>{ROAD_TO_GERMANY_2028.transparencyNote}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
