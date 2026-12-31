import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useSceneStore, type SectionId } from '../store/useSceneStore';

gsap.registerPlugin(ScrollTrigger);

interface SectionBand {
  id: SectionId;
  startProgress: number;
  endProgress: number;
}

const CANONICAL_BANDS: SectionBand[] = [
  { id: 'hero', startProgress: 0.0, endProgress: 0.16 },
  { id: 'about', startProgress: 0.16, endProgress: 0.36 },
  { id: 'showcase', startProgress: 0.36, endProgress: 0.58 },
  { id: 'projects', startProgress: 0.58, endProgress: 0.76 },
  { id: 'research', startProgress: 0.76, endProgress: 0.9 },
  { id: 'contact', startProgress: 0.9, endProgress: 1.0 },
];

interface MeasuredSection {
  id: SectionId;
  topY: number;
  bottomY: number;
  startProgress: number;
  endProgress: number;
}

function measureSections(): MeasuredSection[] {
  const maxScroll = Math.max(
    document.documentElement.scrollHeight - window.innerHeight,
    1,
  );

  const measured: MeasuredSection[] = [];
  for (let i = 0; i < CANONICAL_BANDS.length; i++) {
    const band = CANONICAL_BANDS[i];
    const el = document.querySelector<HTMLElement>(`[data-section="${band.id}"]`);
    if (!el) continue;

    const rect = el.getBoundingClientRect();
    const topY = Math.max(0, rect.top + window.scrollY - window.innerHeight * 0.25);
    const nextEl =
      i < CANONICAL_BANDS.length - 1
        ? document.querySelector<HTMLElement>(
            `[data-section="${CANONICAL_BANDS[i + 1].id}"]`,
          )
        : null;
    const bottomY = nextEl
      ? Math.max(topY + 1, nextEl.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.25)
      : maxScroll;

    measured.push({
      id: band.id,
      topY: i === 0 ? 0 : topY,
      bottomY: i === CANONICAL_BANDS.length - 1 ? maxScroll : bottomY,
      startProgress: band.startProgress,
      endProgress: band.endProgress,
    });
  }

  return measured;
}

function mapScrollYToCanonicalProgress(
  scrollY: number,
  sections: MeasuredSection[],
): { progress: number; activeSection: SectionId } {
  if (sections.length === 0) {
    const maxScroll = Math.max(
      document.documentElement.scrollHeight - window.innerHeight,
      1,
    );
    const raw = Math.max(0, Math.min(1, scrollY / maxScroll));
    return { progress: raw, activeSection: 'hero' };
  }

  for (let i = 0; i < sections.length; i++) {
    const s = sections[i];
    if (scrollY <= s.bottomY || i === sections.length - 1) {
      const span = Math.max(s.bottomY - s.topY, 1);
      const localT = Math.max(0, Math.min(1, (scrollY - s.topY) / span));
      const progress = s.startProgress + (s.endProgress - s.startProgress) * localT;
      return { progress, activeSection: s.id };
    }
  }

  return { progress: 1, activeSection: 'contact' };
}

/**
 * Synchronizes Lenis smooth scrolling with GSAP ScrollTrigger & drives
 * section-aligned canonical progress into Zustand without React re-renders.
 */
export function useLenisGsap(prefersReducedMotion: boolean) {
  useEffect(() => {
    const store = useSceneStore.getState();

    let lenis: Lenis | null = null;
    if (!prefersReducedMotion) {
      lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.35,
      });

      lenis.on('scroll', (e: { velocity?: number }) => {
        ScrollTrigger.update();
        store.setScrollVelocity(Math.abs(e.velocity ?? 0));
        store.markUserInteraction();
      });
    }

    let lastScrollY = window.scrollY;
    const tick = (time: number) => {
      lenis?.raf(time * 1000);
      if (!lenis) {
        const curY = window.scrollY;
        store.setScrollVelocity(Math.abs(curY - lastScrollY) * 0.15);
        lastScrollY = curY;
      } else {
        // Gentle velocity decay when wheel rests
        store.setScrollVelocity(store.transient.scrollVelocity * 0.92);
      }
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    let sections = measureSections();
    let lastScrollHeight = document.documentElement.scrollHeight;
    let wasInContact = false;

    const handleRefresh = () => {
      sections = measureSections();
      lastScrollHeight = document.documentElement.scrollHeight;
    };

    ScrollTrigger.addEventListener('refresh', handleRefresh);

    const syncFromScrollY = () => {
      const docHeight = document.documentElement.scrollHeight;
      if (Math.abs(docHeight - lastScrollHeight) > 40) {
        sections = measureSections();
        lastScrollHeight = docHeight;
      }

      const currentY = window.scrollY;
      const { progress, activeSection } = mapScrollYToCanonicalProgress(
        currentY,
        sections,
      );

      store.setScrollProgress(progress);
      store.setActiveSection(activeSection);

      if (activeSection === 'projects' || activeSection === 'research') {
        store.setRobotMood('focused');
      } else if (activeSection === 'contact') {
        store.setRobotMood('happy');
        if (!wasInContact) {
          wasInContact = true;
          store.triggerWave();
        }
      } else {
        store.setRobotMood('neutral');
      }

      if (activeSection !== 'contact') {
        wasInContact = false;
      }
    };

    const masterTrigger = ScrollTrigger.create({
      trigger: document.documentElement,
      start: 'top top',
      end: 'bottom bottom',
      scrub: prefersReducedMotion ? false : 1.2,
      onUpdate: syncFromScrollY,
    });

    window.addEventListener('scroll', syncFromScrollY, { passive: true });

    const handleNavigate = (event: Event) => {
      const custom = event as CustomEvent<{ target: string }>;
      const el = document.querySelector(custom.detail.target);
      if (!el) return;
      if (lenis) {
        lenis.scrollTo(el as HTMLElement, { offset: 0, duration: 1.2 });
      } else {
        el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
    };

    window.addEventListener('portfolio:scroll-to', handleNavigate);

    const refreshId = window.setTimeout(() => {
      ScrollTrigger.refresh();
      sections = measureSections();
    }, 300);

    return () => {
      window.clearTimeout(refreshId);
      window.removeEventListener('scroll', syncFromScrollY);
      window.removeEventListener('portfolio:scroll-to', handleNavigate);
      ScrollTrigger.removeEventListener('refresh', handleRefresh);
      masterTrigger.kill();
      gsap.ticker.remove(tick);
      lenis?.destroy();
    };
  }, [prefersReducedMotion]);
}

export function scrollToSection(sectionSelector: string) {
  window.dispatchEvent(
    new CustomEvent('portfolio:scroll-to', { detail: { target: sectionSelector } }),
  );
}
