import { useEffect, useRef } from 'react';
import { SceneCanvas } from './components/canvas/SceneCanvas';
import { AboutBentoSection } from './components/sections/AboutBentoSection';
import { ContactFooterSection } from './components/sections/ContactFooterSection';
import { FlagshipShowcaseSection } from './components/sections/FlagshipShowcaseSection';
import { HeroSection } from './components/sections/HeroSection';
import { ProjectsSection } from './components/sections/ProjectsSection';
import { ResearchTimelineSection } from './components/sections/ResearchTimelineSection';
import { CommandPalette } from './components/ui/CommandPalette';
import { CustomCursor } from './components/ui/CustomCursor';
import { Navbar } from './components/ui/Navbar';
import { Preloader } from './components/ui/Preloader';
import { ProjectModal } from './components/ui/ProjectModal';
import { ResumeModal } from './components/ui/ResumeModal';
import { RobotChatbot } from './components/ui/RobotChatbot';
import { useGlobalPointer } from './hooks/useGlobalPointer';
import { useIsMobile } from './hooks/useIsMobile';
import { useLenisGsap } from './hooks/useLenisGsap';
import { useSceneStore } from './store/useSceneStore';

function TopReadingProgress() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let rafId = 0;
    const sync = () => {
      if (barRef.current) {
        const p = useSceneStore.getState().transient.scrollProgress;
        barRef.current.style.transform = `scaleX(${Math.max(0.01, p)})`;
      }
      rafId = requestAnimationFrame(sync);
    };
    rafId = requestAnimationFrame(sync);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 right-0 z-50 h-[2px] bg-transparent"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left bg-[var(--accent)] shadow-[0_0_10px_var(--accent)]"
        style={{ transform: 'scaleX(0.01)' }}
      />
    </div>
  );
}

function ToastBanner() {
  const toastMessage = useSceneStore((s) => s.toastMessage);
  if (!toastMessage) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="glass-elevated fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full border border-[var(--accent)]/35 px-5 py-2.5 font-mono-tech text-xs text-[var(--text-primary)]"
    >
      {toastMessage}
    </div>
  );
}

export function App() {
  const { isMobile, prefersReducedMotion } = useIsMobile();

  useGlobalPointer(isMobile);
  useLenisGsap(prefersReducedMotion);

  return (
    <div className="relative min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors duration-500">
      <TopReadingProgress />
      <Preloader prefersReducedMotion={prefersReducedMotion} />
      <CustomCursor
        isMobile={isMobile}
        prefersReducedMotion={prefersReducedMotion}
      />
      <Navbar />

      {/* Layer 1: Persistent Fixed 3D Studio Canvas */}
      <SceneCanvas
        isMobile={isMobile}
        prefersReducedMotion={prefersReducedMotion}
      />

      {/* Scrollable DOM Content Overlay */}
      <main className="pointer-events-none relative z-20">
        <HeroSection />
        <AboutBentoSection prefersReducedMotion={prefersReducedMotion} />
        <FlagshipShowcaseSection
          prefersReducedMotion={prefersReducedMotion}
        />
        <ProjectsSection prefersReducedMotion={prefersReducedMotion} />
        <ResearchTimelineSection
          prefersReducedMotion={prefersReducedMotion}
        />
        <ContactFooterSection />
      </main>

      <RobotChatbot />
      <ProjectModal />
      <ResumeModal />
      <CommandPalette />
      <ToastBanner />
    </div>
  );
}

export default App;
