import { useEffect, useState } from 'react';
import { Award, BookOpen, Download, GraduationCap, Layers, X } from 'lucide-react';
import {
  AWARDS_AND_HONORS,
  PORTFOLIO_PROFILE,
  RESEARCH_MILESTONES,
  SELECTED_PROJECTS,
} from '../../data/portfolio';
import { useSceneStore } from '../../store/useSceneStore';

export function ResumeModal() {
  const isResumeOpen = useSceneStore((s) => s.isResumeOpen);
  const setResumeOpen = useSceneStore((s) => s.setResumeOpen);
  const showToast = useSceneStore((s) => s.showToast);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (!isResumeOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setResumeOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isResumeOpen, setResumeOpen]);

  if (!isResumeOpen) return null;

  const handleDownloadPdf = async () => {
    setDownloading(true);
    try {
      const res = await fetch(PORTFOLIO_PROFILE.resumeUrl, { method: 'HEAD' });
      const contentType = res.headers.get('content-type') ?? '';
      if (res.ok && contentType.includes('pdf')) {
        const link = document.createElement('a');
        link.href = PORTFOLIO_PROFILE.resumeUrl;
        link.download = 'Sivakarthik_Baskar_Resume.pdf';
        link.click();
        showToast('Downloading Sivakarthik_Baskar_Resume.pdf');
      } else {
        showToast('Drop resume.pdf into public/ to enable direct PDF download');
      }
    } catch {
      showToast('Drop resume.pdf into public/ to enable direct PDF download');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div
      data-no-robot-click="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      onClick={() => setResumeOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="resume-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="glass-elevated flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl"
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--glass-border)] px-6 py-4">
          <div>
            <span className="font-mono-tech text-[10px] tracking-[0.2em] text-[var(--accent)]">
              CURRICULUM VITAE // SUMMARY
            </span>
            <h3
              id="resume-modal-title"
              className="font-display text-xl font-semibold text-[var(--text-primary)] sm:text-2xl"
            >
              {PORTFOLIO_PROFILE.name}
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void handleDownloadPdf()}
              disabled={downloading}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{downloading ? 'Checking...' : 'Download PDF'}</span>
            </button>
            <button
              type="button"
              onClick={() => setResumeOpen(false)}
              aria-label="Close resume preview"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--glass-border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="space-y-6 overflow-y-auto p-6">
          {/* Education */}
          <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--pill-bg)] p-4">
            <div className="flex items-center gap-2 font-mono-tech text-xs text-[var(--accent)]">
              <GraduationCap className="h-4 w-4" />
              <span>EDUCATION</span>
            </div>
            <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
              <div className="font-display text-base font-semibold text-[var(--text-primary)]">
                {PORTFOLIO_PROFILE.university}
              </div>
              <span className="font-mono-tech text-xs font-medium text-[var(--accent)]">
                CGPA {PORTFOLIO_PROFILE.cgpa}
              </span>
            </div>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {PORTFOLIO_PROFILE.degree} · {PORTFOLIO_PROFILE.location}
            </p>
            <p className="mt-1.5 font-mono-tech text-[11px] text-[var(--accent)]">
              TARGETING 2028 MS ENTRY · GERMANY (TU9 &amp; RWTH AACHEN)
            </p>
          </div>

          {/* Research Highlights */}
          <div>
            <div className="flex items-center gap-2 font-mono-tech text-xs text-[var(--accent)]">
              <BookOpen className="h-4 w-4" />
              <span>RESEARCH &amp; PUBLICATIONS</span>
            </div>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {RESEARCH_MILESTONES.slice(0, 4).map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-[var(--glass-border)] bg-[var(--pill-bg)] p-3.5"
                >
                  <div className="font-mono-tech text-[10px] text-[var(--accent)]">
                    {item.tag} · {item.year}
                  </div>
                  <div className="font-display mt-1 text-sm font-semibold text-[var(--text-primary)]">
                    {item.title}
                  </div>
                  <div className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    {item.venue}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Key Projects (Core 6 Germany 2028) */}
          <div>
            <div className="flex items-center gap-2 font-mono-tech text-xs text-[var(--accent)]">
              <Layers className="h-4 w-4" />
              <span>CORE 6 RESEARCH SYSTEMS (GERMANY 2028 DOSSIER)</span>
            </div>
            <div className="mt-3 space-y-2.5">
              {SELECTED_PROJECTS.map((proj) => (
                <div
                  key={proj.id}
                  className="rounded-xl border border-[var(--glass-border)] bg-[var(--pill-bg)] p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-display text-sm font-semibold text-[var(--text-primary)]">
                      #{String(proj.number).padStart(2, '0')} · {proj.shortTitle}
                    </span>
                    <span className="font-mono-tech text-[10px] text-[var(--accent)]">
                      {proj.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {proj.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Awards & Honors */}
          <div>
            <div className="flex items-center gap-2 font-mono-tech text-xs text-[var(--accent)]">
              <Award className="h-4 w-4" />
              <span>AWARDS, HONORS &amp; MEMBERSHIPS</span>
            </div>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {AWARDS_AND_HONORS.map((award) => (
                <div
                  key={award.id}
                  className="rounded-xl border border-[var(--glass-border)] bg-[var(--pill-bg)] p-3"
                >
                  <div className="font-mono-tech text-[10px] text-[var(--accent)]">
                    {award.badge}
                  </div>
                  <div className="mt-1 text-sm font-medium text-[var(--text-primary)]">
                    {award.title}
                  </div>
                  <div className="text-xs text-[var(--text-secondary)]">
                    {award.subtitle}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
