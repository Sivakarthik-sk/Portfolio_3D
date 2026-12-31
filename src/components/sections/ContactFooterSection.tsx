import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Clock,
  Code2,
  Copy,
  FileText,
  Globe,
  Hand,
  MessageSquarePlus,
} from 'lucide-react';
import { PORTFOLIO_PROFILE } from '../../data/portfolio';
import { useSceneStore } from '../../store/useSceneStore';
import { MagneticButton } from '../ui/MagneticButton';

function formatIstClock(): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    }).format(new Date());
  } catch {
    return 'IST';
  }
}

export function ContactFooterSection() {
  const language = useSceneStore((s) => s.language);
  const showToast = useSceneStore((s) => s.showToast);
  const triggerWave = useSceneStore((s) => s.triggerWave);
  const setResumeOpen = useSceneStore((s) => s.setResumeOpen);
  const setContactOpen = useSceneStore((s) => s.setContactOpen);
  const [copied, setCopied] = useState(false);
  const [istTime, setIstTime] = useState(() => formatIstClock());

  const isTamil = language === 'ta';

  useEffect(() => {
    const id = window.setInterval(() => {
      setIstTime(formatIstClock());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO_PROFILE.email);
      setCopied(true);
      showToast(`Copied ${PORTFOLIO_PROFILE.email}`);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast(PORTFOLIO_PROFILE.email);
    }
  };

  return (
    <footer
      data-section="contact"
      className="pointer-events-none relative mx-auto flex min-h-screen w-full max-w-7xl flex-col justify-between px-6 pt-20 pb-20 sm:px-12 sm:pt-22 sm:pb-16"
    >
      {/* Top Heading */}
      <div className="mx-auto max-w-2xl text-center">
        <p className="font-mono-tech text-xs tracking-[0.2em] text-[var(--accent)]">
          05 // CONNECT &amp; COLLABORATE
        </p>
        <h2 className="font-display hero-headline-gradient mt-2.5 text-3xl font-bold tracking-tight sm:text-5xl">
          {isTamil
            ? 'இணைந்து தன்னாட்சி அமைப்புகளை உருவாக்குவோம்.'
            : "Let's engineer autonomous systems together."}
        </h2>
        <p className="mt-2.5 text-xs text-[var(--text-secondary)] sm:text-base">
          {isTamil
            ? '2028 ஜெர்மனி (TU9 & RWTH Aachen) எம்.எஸ். ஆராய்ச்சி, AI, ரோபோடிக்ஸ் & ஆட்டோனாமஸ் வாகன ஒத்துழைப்புகளுக்குத் தயார்.'
            : 'Targeting 2028 MS Entry in Germany (TU9 & RWTH Aachen) · Open to AI, Robotics & Autonomous Systems research collaborations.'}
        </p>
      </div>

      {/* Center Stage Open for Waving 3D Robot */}
      <div className="flex-1 min-h-[300px] sm:min-h-[360px]" />

      {/* Bottom Contact Actions */}
      <div className="pointer-events-auto mx-auto w-full max-w-4xl space-y-5">
        <div className="flex flex-wrap items-center justify-center gap-3">
          <MagneticButton>
            <button
              type="button"
              onClick={() => setContactOpen(true)}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white shadow-[0_0_24px_rgba(56,189,248,0.28)] transition-all hover:opacity-95 active:scale-95 cursor-pointer"
            >
              <MessageSquarePlus className="h-4 w-4" />
              <span>
                {isTamil ? 'தொடர்பு கொள்ள / செய்தி அனுப்பு' : 'Contact Me / Send Message'}
              </span>
            </button>
          </MagneticButton>

          <MagneticButton>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-2.5 rounded-full bg-[var(--text-primary)] px-6 py-3 text-sm font-medium text-[var(--bg-primary)] transition-all hover:opacity-90 active:scale-95 cursor-pointer"
            >
              {copied ? (
                <Check className="h-4 w-4 text-emerald-500" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              <span>{PORTFOLIO_PROFILE.email}</span>
            </button>
          </MagneticButton>

          <MagneticButton>
            <button
              type="button"
              onClick={() => triggerWave()}
              className="glass-elevated inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium text-[var(--accent)] transition-colors hover:border-[var(--glass-border-hover)] cursor-pointer"
            >
              <Hand className="h-4 w-4" />
              <span>{isTamil ? 'வணக்கம்' : 'Say Hi'}</span>
            </button>
          </MagneticButton>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <a
            href={PORTFOLIO_PROFILE.github}
            target="_blank"
            rel="noreferrer"
            className="glass-elevated group flex items-center justify-between rounded-2xl px-5 py-4 transition-all hover:-translate-y-0.5 hover:border-[var(--glass-border-hover)]"
          >
            <div className="flex items-center gap-3">
              <Code2 className="h-4 w-4 text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]" />
              <div>
                <div className="text-sm font-medium text-[var(--text-primary)]">
                  GitHub
                </div>
                <div className="font-mono-tech text-[11px] text-[var(--text-secondary)]">
                  @Sivakarthik-sk
                </div>
              </div>
            </div>
            <ArrowUpRight className="h-4 w-4 text-[var(--text-muted)] transition-colors group-hover:text-[var(--accent)]" />
          </a>

          <a
            href={PORTFOLIO_PROFILE.linkedin}
            target="_blank"
            rel="noreferrer"
            className="glass-elevated group flex items-center justify-between rounded-2xl px-5 py-4 transition-all hover:-translate-y-0.5 hover:border-[var(--glass-border-hover)]"
          >
            <div className="flex items-center gap-3">
              <Globe className="h-4 w-4 text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]" />
              <div>
                <div className="text-sm font-medium text-[var(--text-primary)]">
                  LinkedIn
                </div>
                <div className="font-mono-tech text-[11px] text-[var(--text-secondary)]">
                  Research Network
                </div>
              </div>
            </div>
            <ArrowUpRight className="h-4 w-4 text-[var(--text-muted)] transition-colors group-hover:text-[var(--accent)]" />
          </a>

          <button
            type="button"
            onClick={() => setResumeOpen(true)}
            className="glass-elevated group flex items-center justify-between rounded-2xl px-5 py-4 text-left transition-all hover:-translate-y-0.5 hover:border-[var(--glass-border-hover)] cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <FileText className="h-4 w-4 text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]" />
              <div>
                <div className="text-sm font-medium text-[var(--text-primary)]">
                  Resume
                </div>
                <div className="font-mono-tech text-[11px] text-[var(--text-secondary)]">
                  Interactive Summary &amp; PDF
                </div>
              </div>
            </div>
            <ArrowUpRight className="h-4 w-4 text-[var(--text-muted)] transition-colors group-hover:text-[var(--accent)]" />
          </button>
        </div>

        {/* Live IST Telemetry + Portfolio_3D Repo Credit + Copyright Strip */}
        <div className="glass-surface flex flex-col items-center justify-between gap-2 rounded-2xl px-5 py-3 text-xs text-[var(--text-muted)] sm:flex-row md:mr-56">
          <span className="font-mono-tech text-[var(--text-secondary)]">
            © 2027 {PORTFOLIO_PROFILE.name}
          </span>

          <div className="flex items-center gap-2 font-mono-tech text-[11px] text-[var(--text-primary)]">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse-dot" />
            <Clock className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>
              {PORTFOLIO_PROFILE.location} · {istTime} IST
            </span>
          </div>

          <a
            href={PORTFOLIO_PROFILE.portfolioRepo}
            target="_blank"
            rel="noreferrer"
            className="font-mono-tech text-[var(--text-secondary)] transition-colors hover:text-[var(--accent)]"
          >
            Portfolio_3D Source ↗
          </a>
        </div>
      </div>
    </footer>
  );
}
