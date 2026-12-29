import { useEffect, useRef } from 'react';
import { Volume2, X } from 'lucide-react';
import { PORTFOLIO_PROFILE } from './data/portfolio';
import { SceneCanvas } from './components/canvas/SceneCanvas';
import { AboutBentoSection } from './components/sections/AboutBentoSection';
import { ContactFooterSection } from './components/sections/ContactFooterSection';
import { FlagshipShowcaseSection } from './components/sections/FlagshipShowcaseSection';
import { HeroSection } from './components/sections/HeroSection';
import { ProjectsSection } from './components/sections/ProjectsSection';
import { ResearchTimelineSection } from './components/sections/ResearchTimelineSection';
import { CommandPalette } from './components/ui/CommandPalette';
import { ContactModal } from './components/ui/ContactModal';
import { CustomCursor } from './components/ui/CustomCursor';
import { Navbar } from './components/ui/Navbar';
import { Preloader } from './components/ui/Preloader';
import { ProjectModal } from './components/ui/ProjectModal';
import { ResumeModal } from './components/ui/ResumeModal';
import { RobotChatbot } from './components/ui/RobotChatbot';
import { useAdaptiveAudio } from './hooks/useAdaptiveAudio';
import { useGlobalPointer } from './hooks/useGlobalPointer';
import { useIsMobile } from './hooks/useIsMobile';
import { useLenisGsap } from './hooks/useLenisGsap';
import { speakRobotText } from './hooks/useRobotSpeech';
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

function LiveSpeechCaptionBar() {
  const captionText = useSceneStore((s) => s.captionText);
  const ttsNotice = useSceneStore((s) => s.ttsNotice);
  const language = useSceneStore((s) => s.language);
  const setLanguage = useSceneStore((s) => s.setLanguage);
  const setCaptionText = useSceneStore((s) => s.setCaptionText);
  const setTtsNotice = useSceneStore((s) => s.setTtsNotice);
  const isChatOpen = useSceneStore((s) => s.isChatOpen);

  if (!captionText && !ttsNotice) return null;

  return (
    <div
      data-no-robot-click="true"
      className={`pointer-events-none fixed left-1/2 z-30 w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 transition-all duration-300 ${
        isChatOpen ? 'bottom-24 sm:bottom-28' : 'bottom-24 sm:bottom-28'
      }`}
    >
      {captionText && (
        <div
          role="status"
          aria-live="polite"
          className={`pointer-events-auto glass-elevated flex items-start justify-between gap-3 rounded-2xl px-4 py-2.5 text-xs leading-relaxed text-[var(--text-primary)] sm:text-sm ${
            language === 'ta' ? 'font-tamil' : ''
          }`}
        >
          <div className="flex items-start gap-2.5">
            <Volume2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
            <span>{captionText}</span>
          </div>
          <button
            type="button"
            onClick={() => setCaptionText(null)}
            aria-label="Dismiss caption"
            className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {ttsNotice && (
        <div className="glass-surface mt-2 flex flex-wrap items-center justify-between gap-2 rounded-full px-3.5 py-1.5 font-mono-tech text-[10px] text-[var(--text-secondary)]">
          <span>{ttsNotice}</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setTtsNotice(null);
                setLanguage('en');
                void speakRobotText(PORTFOLIO_PROFILE.spokenIntro, {
                  language: 'en',
                  isIntro: true,
                  caption: PORTFOLIO_PROFILE.spokenIntro,
                });
              }}
              className="text-[var(--accent)] underline cursor-pointer"
            >
              Switch to English audio
            </button>
            <button
              type="button"
              onClick={() => setTtsNotice(null)}
              aria-label="Close voice notice"
              className="text-[var(--text-muted)] cursor-pointer"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        </div>
      )}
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
  useAdaptiveAudio(prefersReducedMotion);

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

      <LiveSpeechCaptionBar />
      <RobotChatbot />
      <ProjectModal />
      <ResumeModal />
      <ContactModal />
      <CommandPalette />
      <ToastBanner />
    </div>
  );
}

export default App;
