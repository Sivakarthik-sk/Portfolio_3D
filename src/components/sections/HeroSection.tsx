import { ArrowDownRight, FileText, Sparkles, Volume2 } from 'lucide-react';
import { PORTFOLIO_PROFILE } from '../../data/portfolio';
import { scrollToSection } from '../../hooks/useLenisGsap';
import { useRobotSpeech } from '../../hooks/useRobotSpeech';
import { useSceneStore } from '../../store/useSceneStore';
import { MagneticButton } from '../ui/MagneticButton';

export function HeroSection() {
  const language = useSceneStore((s) => s.language);
  const triggerWave = useSceneStore((s) => s.triggerWave);
  const setResumeOpen = useSceneStore((s) => s.setResumeOpen);
  const setMuted = useSceneStore((s) => s.setMuted);
  const { speak } = useRobotSpeech();

  const isTamil = language === 'ta';

  const handleHearIntro = () => {
    setMuted(false);
    triggerWave();
    const script = isTamil
      ? PORTFOLIO_PROFILE.spokenIntroTa
      : PORTFOLIO_PROFILE.spokenIntro;
    speak(script, { language, isIntro: true, caption: script });
  };

  return (
    <section
      data-section="hero"
      className="pointer-events-none relative flex min-h-screen w-full flex-col justify-between pt-20 pb-8 sm:pt-24 sm:pb-10"
    >
      {/* Upper Header & Giant Layered Display Typography */}
      <div className="mx-auto flex w-full max-w-7xl flex-col items-center px-6 text-center md:px-10">
        <div className="pointer-events-auto glass-surface inline-flex items-center gap-2 rounded-full px-3.5 py-1.5">
          <span className="h-2 w-2 rounded-full bg-[var(--accent)] animate-pulse-dot" />
          <span className="font-mono-tech text-[9px] tracking-[0.16em] text-[var(--text-primary)] sm:text-[11px]">
            {PORTFOLIO_PROFILE.availability}
          </span>
        </div>

        <h1 className="font-display hero-headline-size hero-headline-gradient mt-3.5 max-w-5xl font-bold uppercase select-none">
          {PORTFOLIO_PROFILE.name}
        </h1>

        <p className="mt-2 max-w-xl text-xs font-medium tracking-wide text-[var(--text-secondary)] sm:text-base">
          {PORTFOLIO_PROFILE.role}
        </p>
      </div>

      {/* Center Breathing Room for the 3D Greeting Robot */}
      <div className="flex-1 min-h-[280px] sm:min-h-[340px]" />

      {/* Bottom Action Bar & Scroll Indicator with Safe Responsive Padding */}
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-4 px-6 md:px-10 md:pr-64">
        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          <MagneticButton>
            <button
              type="button"
              onClick={() => scrollToSection('[data-section="projects"]')}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--text-primary)] px-5 py-2.5 text-sm font-medium text-[var(--bg-primary)] transition-all hover:opacity-90 hover:shadow-[0_0_24px_rgba(56,189,248,0.28)] active:scale-95 cursor-pointer sm:px-6 sm:py-3"
            >
              <span>{isTamil ? 'திட்டங்களைப் பார்' : 'Explore Work'}</span>
              <ArrowDownRight className="h-4 w-4" />
            </button>
          </MagneticButton>

          <MagneticButton>
            <button
              type="button"
              onClick={() => setResumeOpen(true)}
              className="glass-surface inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-all hover:border-[var(--glass-border-hover)] active:scale-95 cursor-pointer sm:px-6 sm:py-3"
            >
              <FileText className="h-4 w-4 text-[var(--accent)]" />
              <span>{isTamil ? 'ரெஸ்யூம்' : 'Download Resume'}</span>
            </button>
          </MagneticButton>

          <MagneticButton>
            <button
              type="button"
              onClick={handleHearIntro}
              className="glass-surface inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-medium text-[var(--accent)] transition-all hover:border-[var(--glass-border-hover)] active:scale-95 cursor-pointer sm:py-3"
              title="Robot waves and speaks welcome intro"
            >
              <Volume2 className="h-3.5 w-3.5" />
              <span>{isTamil ? 'அறிமுகம் கேள்' : 'Hear Intro'}</span>
            </button>
          </MagneticButton>

          <button
            type="button"
            onClick={() => triggerWave()}
            className="glass-surface inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--glass-border-hover)] hover:text-[var(--accent)] cursor-pointer sm:hidden"
          >
            <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>Wave</span>
          </button>
        </div>

        <div className="flex items-center gap-4">
          <span className="font-mono-tech hidden text-[11px] tracking-[0.14em] text-[var(--text-muted)] xl:inline">
            CLICK TO WAVE · DOUBLE-CLICK TO CELEBRATE
          </span>
          <button
            type="button"
            onClick={() => scrollToSection('[data-section="about"]')}
            aria-label="Scroll to About section"
            className="pointer-events-auto flex h-10 w-6 items-start justify-center rounded-full border border-[var(--glass-border)] p-1.5 transition-colors hover:border-[var(--accent)] cursor-pointer"
          >
            <span className="h-2 w-1 rounded-full bg-[var(--accent)] animate-scroll-wheel" />
          </button>
        </div>
      </div>
    </section>
  );
}
