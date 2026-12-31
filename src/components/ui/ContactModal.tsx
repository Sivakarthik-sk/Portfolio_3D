import { useEffect, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Copy,
  Info,
  Loader2,
  Mail,
  MessageCircle,
  Phone,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { PORTFOLIO_PROFILE } from '../../data/portfolio';
import { useSceneStore } from '../../store/useSceneStore';

type ContactMethod = 'email' | 'mobile';
type SubmitState = 'idle' | 'submitting' | 'success' | 'error' | 'unconfigured';

const COUNTRY_CODES = [
  { code: '+91', label: '+91 IN' },
  { code: '+49', label: '+49 DE' },
  { code: '+1', label: '+1 US/CA' },
  { code: '+44', label: '+44 UK' },
  { code: '+81', label: '+81 JP' },
  { code: 'Other', label: 'Other' },
];

const TOPICS_EN = [
  '2028 MS / Research Lab',
  'Internship / Hiring',
  'EV / Robotics Collaboration',
  'General Inquiry',
];

const TOPICS_TA = [
  '2028 MS / ஆராய்ச்சி ஆய்வகம்',
  'இன்டர்ன்ஷிப் / பணி',
  'EV / ரோபோடிக்ஸ் ஒத்துழைப்பு',
  'பொது விசாரணை',
];

export function ContactModal() {
  const isContactOpen = useSceneStore((s) => s.isContactOpen);
  const setContactOpen = useSceneStore((s) => s.setContactOpen);
  const language = useSceneStore((s) => s.language);
  const triggerCelebrate = useSceneStore((s) => s.triggerCelebrate);
  const triggerThemeReact = useSceneStore((s) => s.triggerThemeReact);
  const showToast = useSceneStore((s) => s.showToast);

  const isTamil = language === 'ta';
  const topics = isTamil ? TOPICS_TA : TOPICS_EN;

  const [method, setMethod] = useState<ContactMethod>('email');
  const [countryCode, setCountryCode] = useState('+91');
  const [customCode, setCustomCode] = useState('+');
  const [preferWhatsapp, setPreferWhatsapp] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [topic, setTopic] = useState(TOPICS_EN[0]);
  const [message, setMessage] = useState('');
  const [botcheck, setBotcheck] = useState(false);

  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiErrorDetail, setApiErrorDetail] = useState<string | null>(null);
  const [submitState, setSubmitState] = useState<SubmitState>('idle');

  // Auto-open once per browser session after 1.2s dwell in Contact Footer (>= 94%)
  useEffect(() => {
    let dwellTimer: number | undefined;
    const pollId = window.setInterval(() => {
      try {
        if (window.sessionStorage.getItem('contactPopupShown') === 'true') {
          return;
        }
      } catch {
        return;
      }

      const state = useSceneStore.getState();
      const contactEl = document.querySelector<HTMLElement>('[data-section="contact"]');
      const contactRect = contactEl?.getBoundingClientRect();
      const inContactViewport =
        Boolean(contactRect) &&
        (contactRect as DOMRect).top <= window.innerHeight * 0.55 &&
        (contactRect as DOMRect).bottom >= window.innerHeight * 0.4;

      const eligible =
        state.preloaderDone &&
        (state.transient.scrollProgress >= 0.93 || inContactViewport) &&
        !state.isContactOpen &&
        !state.isChatOpen &&
        !state.isResumeOpen &&
        !state.selectedProjectId &&
        !state.isCommandPaletteOpen;

      if (eligible) {
        if (dwellTimer === undefined) {
          dwellTimer = window.setTimeout(() => {
            const latest = useSceneStore.getState();
            const latestRect = document
              .querySelector<HTMLElement>('[data-section="contact"]')
              ?.getBoundingClientRect();
            const stillInContact =
              latest.transient.scrollProgress >= 0.93 ||
              (Boolean(latestRect) &&
                (latestRect as DOMRect).top <= window.innerHeight * 0.55);

            if (
              stillInContact &&
              !latest.isChatOpen &&
              !latest.isResumeOpen &&
              !latest.isContactOpen
            ) {
              try {
                window.sessionStorage.setItem('contactPopupShown', 'true');
              } catch {
                // Ignore storage errors
              }
              latest.setContactOpen(true);
            }
            dwellTimer = undefined;
          }, 1200);
        }
      } else if (dwellTimer !== undefined) {
        window.clearTimeout(dwellTimer);
        dwellTimer = undefined;
      }
    }, 300);

    return () => {
      window.clearInterval(pollId);
      if (dwellTimer !== undefined) {
        window.clearTimeout(dwellTimer);
      }
    };
  }, []);

  const handleClose = () => {
    setContactOpen(false);
    triggerThemeReact();
  };

  useEffect(() => {
    if (!isContactOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isContactOpen]);

  useEffect(() => {
    setTopic(isTamil ? TOPICS_TA[0] : TOPICS_EN[0]);
  }, [isTamil]);

  if (!isContactOpen) return null;

  const resolvedDialCode =
    countryCode === 'Other' ? customCode.trim() : countryCode;
  const formattedMobile = `${resolvedDialCode} ${mobile.replace(/\D/g, '')}`.trim();

  const buildSummaryText = () => {
    const contactLine =
      method === 'email'
        ? `Email: ${email.trim()}`
        : `Mobile: ${formattedMobile}${preferWhatsapp ? ' (Prefers WhatsApp / Call reply)' : ''}`;
    return `Name: ${name.trim()}\n${contactLine}\nTopic: ${topic}\nLanguage: ${language}\n\nMessage:\n${message.trim()}`;
  };

  const buildMailtoUrl = () => {
    const subject = encodeURIComponent(
      `[Portfolio Inquiry] ${topic} — ${name.trim() || 'Visitor'}`,
    );
    const body = encodeURIComponent(buildSummaryText());
    return `mailto:${PORTFOLIO_PROFILE.email}?subject=${subject}&body=${body}`;
  };

  const buildWhatsAppUrl = () => {
    const text = encodeURIComponent(
      `Hi Sivakarthik! (${topic})\n\n${buildSummaryText()}`,
    );
    return `https://wa.me/?text=${text}`;
  };

  const handleCopyFallbackMessage = async () => {
    const full = `To: ${PORTFOLIO_PROFILE.email}\n${buildSummaryText()}`;
    try {
      await navigator.clipboard.writeText(full);
      showToast(
        isTamil ? 'செய்தி நகலெடுக்கப்பட்டது' : 'Formatted message copied to clipboard',
      );
    } catch {
      showToast(PORTFOLIO_PROFILE.email);
    }
  };

  const validate = (): boolean => {
    if (!name.trim()) {
      setValidationError(
        isTamil ? 'உங்கள் பெயரை உள்ளிடவும்.' : 'Please enter your name.',
      );
      return false;
    }

    if (method === 'email') {
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
      if (!emailOk) {
        setValidationError(
          isTamil
            ? 'சரியான மின்னஞ்சல் முகவரியை உள்ளிடவும்.'
            : 'Please enter a valid email address.',
        );
        return false;
      }
    } else {
      const digits = mobile.replace(/\D/g, '');
      if (digits.length < 7 || digits.length > 15) {
        setValidationError(
          isTamil
            ? '7 முதல் 15 இலக்கங்கள் கொண்ட சரியான மொபைல் எண்ணை உள்ளிடவும்.'
            : 'Please enter a valid mobile number (7–15 digits).',
        );
        return false;
      }
    }

    if (message.trim().length < 5) {
      setValidationError(
        isTamil
          ? 'குறைந்தது 5 எழுத்துக்களில் செய்தி எழுதவும்.'
          : 'Please write a short message (at least 5 characters).',
      );
      return false;
    }

    setValidationError(null);
    return true;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (botcheck) {
      setSubmitState('success');
      return;
    }
    if (!validate()) return;

    const web3FormsKey = (
      import.meta.env.VITE_WEB3FORMS_ACCESS_KEY as string | undefined
    )?.trim();
    const customEndpoint = (
      import.meta.env.VITE_CONTACT_ENDPOINT as string | undefined
    )?.trim();

    if (!web3FormsKey && !customEndpoint) {
      setApiErrorDetail(null);
      setSubmitState('unconfigured');
      return;
    }

    setSubmitState('submitting');
    setApiErrorDetail(null);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 12000);

    const contactValue =
      method === 'email' ? email.trim() : formattedMobile;

    try {
      const endpoint = customEndpoint || 'https://api.web3forms.com/submit';
      const payload = {
        access_key: web3FormsKey,
        subject: `[Portfolio 3D] ${topic} from ${name.trim()}`,
        from_name: name.trim(),
        ...(method === 'email' ? { replyto: email.trim() } : {}),
        contact_method: method === 'email' ? 'Email' : 'Mobile Number',
        contact_value: contactValue,
        whatsapp_preferred: method === 'mobile' ? preferWhatsapp : false,
        topic,
        message: message.trim(),
        language,
        page_url: window.location.href,
        botcheck: false,
      };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify(payload),
      });

      const data = (await res.json().catch(() => ({}))) as {
        success?: boolean;
        message?: string;
      };

      if (!res.ok || data.success !== true) {
        const msg = data.message || `HTTP ${res.status}`;
        console.error('ContactModal Web3Forms submission failed:', res.status, data);
        setApiErrorDetail(`HTTP ${res.status}: ${msg}`);
        setSubmitState('error');
        return;
      }

      setSubmitState('success');
      triggerCelebrate();
      setName('');
      setEmail('');
      setMobile('');
      setMessage('');
    } catch (err) {
      const errMsg =
        err instanceof DOMException && err.name === 'AbortError'
          ? 'Request timed out (12s)'
          : err instanceof Error
            ? err.message
            : 'Network error';
      console.error('ContactModal submission error:', err);
      setApiErrorDetail(errMsg);
      setSubmitState('error');
    } finally {
      window.clearTimeout(timeoutId);
    }
  };

  return (
    <div
      data-no-robot-click="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      onClick={handleClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-modal-title"
        onClick={(e) => e.stopPropagation()}
        className={`glass-elevated relative flex max-h-[92vh] w-full max-w-lg flex-col overflow-y-auto rounded-3xl p-5 sm:p-6 ${
          isTamil ? 'font-tamil' : ''
        }`}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="font-mono-tech inline-flex items-center gap-1.5 text-[10px] tracking-[0.18em] text-[var(--accent)]">
              <Sparkles className="h-3 w-3" />
              <span>
                {isTamil
                  ? 'நேரடித் தொடர்பு // ஜெர்மனி 2028'
                  : 'DIRECT DISPATCH // WEB3FORMS'}
              </span>
            </span>
            <h3
              id="contact-modal-title"
              className="font-display mt-1 text-xl font-semibold text-[var(--text-primary)] sm:text-2xl"
            >
              {isTamil
                ? 'சிவகார்த்திக்கைத் தொடர்பு கொள்ள'
                : 'Message Sivakarthik Directly'}
            </h3>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close contact popup"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--glass-border)] text-[var(--text-secondary)] transition-colors hover:border-[var(--glass-border-hover)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {submitState === 'success' ? (
          <div className="my-8 flex flex-col items-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h4 className="font-display mt-4 text-lg font-semibold text-[var(--text-primary)]">
              {isTamil
                ? 'சிவகார்த்திக்கிற்கு நேரடியாக அனுப்பப்பட்டது!'
                : 'Sent directly to Sivakarthik!'}
            </h4>
            <p className="mt-2 max-w-sm text-sm text-[var(--text-secondary)]">
              {isTamil
                ? 'உங்கள் செய்திக்கு நன்றி. அவர் விரைவில் பதிலளிப்பார்.'
                : 'Thank you for reaching out. He will reply via your chosen contact method soon.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitState('idle');
                handleClose();
              }}
              className="mt-6 rounded-full bg-[var(--accent)] px-6 py-2.5 text-sm font-medium text-white cursor-pointer"
            >
              {isTamil ? 'மூடு' : 'Done'}
            </button>
          </div>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} className="mt-4 space-y-3">
            {/* Hidden Honeypot Checkbox for Web3Forms */}
            <input
              type="checkbox"
              name="botcheck"
              checked={botcheck}
              onChange={(e) => setBotcheck(e.target.checked)}
              tabIndex={-1}
              className="hidden"
              aria-hidden="true"
            />

            {/* Segmented Contact Method Toggle: Email | Mobile Number */}
            <div className="relative grid grid-cols-2 rounded-full border border-[var(--glass-border)] bg-[var(--pill-bg)] p-1">
              <span
                aria-hidden="true"
                className={`absolute top-1 bottom-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-[var(--accent)] transition-transform duration-300 ease-out ${
                  method === 'mobile' ? 'translate-x-full' : 'translate-x-0'
                }`}
              />
              <button
                type="button"
                onClick={() => {
                  setMethod('email');
                  setValidationError(null);
                }}
                className={`relative z-10 flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-medium transition-colors cursor-pointer ${
                  method === 'email'
                    ? 'text-white'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Mail className="h-3.5 w-3.5" />
                <span>{isTamil ? 'மின்னஞ்சல்' : 'Email'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMethod('mobile');
                  setValidationError(null);
                }}
                className={`relative z-10 flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-medium transition-colors cursor-pointer ${
                  method === 'mobile'
                    ? 'text-white'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Phone className="h-3.5 w-3.5" />
                <span>{isTamil ? 'மொபைல் எண்' : 'Mobile Number'}</span>
              </button>
            </div>

            {/* Name */}
            <div>
              <label className="font-mono-tech text-[11px] text-[var(--text-secondary)]">
                {isTamil ? 'உங்கள் பெயர் *' : 'YOUR NAME *'}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={
                  isTamil
                    ? 'உங்கள் பெயரை உள்ளிடவும்'
                    : 'Prof. / Recruiter / Collaborator Name'
                }
                className="mt-1 w-full rounded-xl border border-[var(--glass-border)] bg-[var(--pill-bg)] px-3.5 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            {/* Email OR Mobile Number */}
            {method === 'email' ? (
              <div>
                <label className="font-mono-tech text-[11px] text-[var(--text-secondary)]">
                  {isTamil ? 'மின்னஞ்சல் முகவரி *' : 'EMAIL ADDRESS *'}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@university.de / company.com"
                  className="mt-1 w-full rounded-xl border border-[var(--glass-border)] bg-[var(--pill-bg)] px-3.5 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
            ) : (
              <div className="space-y-2">
                <label className="font-mono-tech text-[11px] text-[var(--text-secondary)]">
                  {isTamil ? 'மொபைல் / WhatsApp எண் *' : 'MOBILE / WHATSAPP NUMBER *'}
                </label>
                <div className="flex gap-2">
                  <select
                    aria-label="Country code"
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className="rounded-xl border border-[var(--glass-border)] bg-[var(--bg-surface)] px-3 py-2 font-mono-tech text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                  >
                    {COUNTRY_CODES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                  {countryCode === 'Other' && (
                    <input
                      type="text"
                      value={customCode}
                      onChange={(e) => setCustomCode(e.target.value)}
                      placeholder="+49"
                      className="w-16 rounded-xl border border-[var(--glass-border)] bg-[var(--pill-bg)] px-2.5 py-2 font-mono-tech text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  )}
                  <input
                    type="tel"
                    inputMode="numeric"
                    required
                    value={mobile}
                    onChange={(e) =>
                      setMobile(e.target.value.replace(/[^\d\s-]/g, ''))
                    }
                    placeholder="9876543210"
                    className="flex-1 rounded-xl border border-[var(--glass-border)] bg-[var(--pill-bg)] px-3.5 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
                <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={preferWhatsapp}
                    onChange={(e) => setPreferWhatsapp(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[var(--accent)]"
                  />
                  <span>
                    {isTamil
                      ? 'இந்த எண்ணில் WhatsApp / Call மூலம் பதிலளிக்கலாம்'
                      : 'Prefer WhatsApp / Call reply on this number'}
                  </span>
                </label>
              </div>
            )}

            {/* Topic Pill Selector */}
            <div>
              <label className="font-mono-tech text-[11px] text-[var(--text-secondary)]">
                {isTamil ? 'தலைப்பு' : 'TOPIC'}
              </label>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {topics.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTopic(t)}
                    className={`rounded-full px-3 py-1 text-xs transition-colors cursor-pointer ${
                      topic === t
                        ? 'bg-[var(--accent)] text-white'
                        : 'theme-pill hover:border-[var(--glass-border-hover)]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Message Textarea */}
            <div>
              <div className="flex items-center justify-between">
                <label className="font-mono-tech text-[11px] text-[var(--text-secondary)]">
                  {isTamil ? 'செய்தி *' : 'MESSAGE *'}
                </label>
                <span className="font-mono-tech text-[10px] text-[var(--text-muted)]">
                  {message.length}/1000
                </span>
              </div>
              <textarea
                required
                maxLength={1000}
                rows={2}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={
                  isTamil
                    ? '2028 MS ஆராய்ச்சி, திட்ட ஒத்துழைப்பு அல்லது பணி வாய்ப்பு பற்றி எழுதுங்கள்...'
                    : 'Share details about 2028 MS research, collaboration, or engineering role...'
                }
                className="mt-1 w-full resize-none rounded-xl border border-[var(--glass-border)] bg-[var(--pill-bg)] px-3.5 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            {validationError && (
              <p className="text-xs font-medium text-rose-400">
                {validationError}
              </p>
            )}

            {/* Clear inline handling for unconfigured key OR API error + 1-click fallbacks */}
            {(submitState === 'unconfigured' || submitState === 'error') && (
              <div className="rounded-xl border border-amber-400/35 bg-amber-500/10 p-3 text-xs text-[var(--text-primary)]">
                <div className="flex items-start gap-2">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                  <p>
                    {submitState === 'unconfigured'
                      ? isTamil
                        ? 'நேரடி சர்வர் மின்னஞ்சல் இன்னும் அமைக்கப்படவில்லை — கீழே உள்ள 1-கிளிக் Email அல்லது WhatsApp மூலம் அனுப்பவும்:'
                        : "Direct server email isn't configured yet — send in 1 click via Email or WhatsApp below:"
                      : isTamil
                        ? `அனுப்ப முடியவில்லை (${apiErrorDetail ?? 'Network error'}). கீழே உள்ள Email அல்லது Copy விருப்பத்தைப் பயன்படுத்தவும்:`
                        : `Couldn't send (${apiErrorDetail ?? 'Network error'}). Use Email App or Copy below:`}
                  </p>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <a
                    href={buildMailtoUrl()}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-3 py-1.5 text-xs font-medium text-white"
                  >
                    <Mail className="h-3 w-3" />
                    <span>
                      {isTamil ? 'மின்னஞ்சல் செயலியில் திற' : 'Open in Email App'}
                    </span>
                  </a>

                  <a
                    href={buildWhatsAppUrl()}
                    target="_blank"
                    rel="noreferrer"
                    className="theme-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs"
                  >
                    <MessageCircle className="h-3 w-3 text-emerald-400" />
                    <span>{isTamil ? 'WhatsApp' : 'Open on WhatsApp'}</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => void handleCopyFallbackMessage()}
                    className="theme-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs cursor-pointer"
                  >
                    <Copy className="h-3 w-3" />
                    <span>
                      {isTamil ? 'செய்தியை நகலெடு' : 'Copy Formatted Message'}
                    </span>
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitState === 'submitting'}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-6 py-2.5 text-sm font-semibold text-white shadow-[0_0_24px_rgba(56,189,248,0.3)] transition-all hover:opacity-95 disabled:opacity-60 cursor-pointer"
            >
              {submitState === 'submitting' ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{isTamil ? 'அனுப்புகிறது...' : 'Sending...'}</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  <span>
                    {isTamil ? 'சிவகார்த்திக்கிற்கு அனுப்பு' : 'Send to Sivakarthik'}
                  </span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
