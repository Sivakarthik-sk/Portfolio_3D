import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Bot,
  Check,
  Copy,
  Mic,
  MicOff,
  Send,
  Square,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  queryPortfolioBrain,
  resetBrainMemory,
  type BotActionChip,
} from '../../data/portfolioBrain';
import { scrollToSection } from '../../hooks/useLenisGsap';
import { useRobotSpeech } from '../../hooks/useRobotSpeech';
import { useVoiceInput } from '../../hooks/useVoiceInput';
import { useSceneStore } from '../../store/useSceneStore';

interface ChatMessage {
  id: string;
  role: 'user' | 'bot';
  text: string;
  time: string;
  actions?: BotActionChip[];
}

const STARTER_CHIPS_EN = [
  'Tell me about DCCF',
  'IDC Robocon Tokyo?',
  'Tech Stack',
  'Hire / Contact',
];

const STARTER_CHIPS_TA = [
  'DCCF பற்றி',
  'Robocon டோக்கியோ',
  'திறன்கள்',
  'தொடர்பு',
];

function nowTimeLabel(): string {
  try {
    return new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

function buildWelcomeMessage(isTamil: boolean): ChatMessage {
  return {
    id: `welcome-${isTamil ? 'ta' : 'en'}`,
    role: 'bot',
    time: nowTimeLabel(),
    text: isTamil
      ? 'வணக்கம்! நான் SIVA-BOT. சிவகார்த்திக்கின் DCCF, IDC Robocon 2026 டோக்கியோ, SIVA, SENTINEL-X அல்லது 2027 பணி வாய்ப்புகள் பற்றி தமிழ் அல்லது ஆங்கிலத்தில் கேளுங்கள்!'
      : "Hi! I'm SIVA-BOT, Sivakarthik's bilingual 3D companion. Ask me about DCCF, IDC Robocon '26 in Tokyo, SIVA, SENTINEL-X, or Summer 2027 availability.",
    actions: [
      {
        label: 'Preview Resume',
        labelTa: 'ரெஸ்யூம் பார்',
        type: 'modal',
        target: 'resume',
      },
      {
        label: 'Open Contact Popup',
        labelTa: 'தொடர்பு படிவம்',
        type: 'modal',
        target: 'contact',
      },
    ],
  };
}

export function RobotChatbot() {
  const isChatOpen = useSceneStore((s) => s.isChatOpen);
  const setChatOpen = useSceneStore((s) => s.setChatOpen);
  const language = useSceneStore((s) => s.language);
  const toggleLanguage = useSceneStore((s) => s.toggleLanguage);
  const isThinking = useSceneStore((s) => s.isThinking);
  const setThinking = useSceneStore((s) => s.setThinking);
  const isSpeaking = useSceneStore((s) => s.isSpeaking);
  const isMuted = useSceneStore((s) => s.isMuted);
  const toggleMuted = useSceneStore((s) => s.toggleMuted);
  const setResumeOpen = useSceneStore((s) => s.setResumeOpen);
  const setContactOpen = useSceneStore((s) => s.setContactOpen);
  const setSelectedProjectId = useSceneStore((s) => s.setSelectedProjectId);
  const setRobotMood = useSceneStore((s) => s.setRobotMood);

  const isTamil = language === 'ta';
  const { speak, stop } = useRobotSpeech();

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    buildWelcomeMessage(isTamil),
  ]);
  const [input, setInput] = useState('');
  const [brainMode, setBrainMode] = useState<'ai' | 'local'>('local');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [reviewPending, setReviewPending] = useState(false);

  const scrollEndRef = useRef<HTMLDivElement>(null);
  const streamTimerRef = useRef<number | undefined>(undefined);
  const reviewTimerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking, isChatOpen]);

  // Keep initial welcome message synced when user toggles EN <-> தமிழ் before chatting
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id.startsWith('welcome-')) {
        return [buildWelcomeMessage(isTamil)];
      }
      return prev;
    });
  }, [isTamil]);

  useEffect(() => {
    return () => {
      if (streamTimerRef.current !== undefined) {
        window.clearInterval(streamTimerRef.current);
      }
      if (reviewTimerRef.current !== undefined) {
        window.clearTimeout(reviewTimerRef.current);
      }
    };
  }, []);

  const handleActionChip = (chip: BotActionChip) => {
    if (chip.type === 'scroll') {
      scrollToSection(chip.target);
    } else if (chip.type === 'link') {
      window.open(chip.target, '_blank', 'noopener,noreferrer');
    } else if (chip.type === 'modal') {
      if (chip.target === 'resume') {
        setResumeOpen(true);
      } else if (chip.target === 'contact') {
        setContactOpen(true);
      } else if (chip.target.startsWith('project:')) {
        setSelectedProjectId(chip.target.replace('project:', ''));
      }
    }
  };

  const sendQuery = async (rawText: string) => {
    const query = rawText.trim();
    if (!query || isThinking) return;

    if (reviewTimerRef.current !== undefined) {
      window.clearTimeout(reviewTimerRef.current);
      reviewTimerRef.current = undefined;
    }
    setReviewPending(false);

    if (streamTimerRef.current !== undefined) {
      window.clearInterval(streamTimerRef.current);
      streamTimerRef.current = undefined;
    }
    stop();

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: query,
      time: nowTimeLabel(),
    };
    const nextHistory = [...messages, userMsg].map((m) => ({
      role: m.role,
      text: m.text,
    }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setThinking(true);

    const startedAt = performance.now();
    const result = await queryPortfolioBrain(query, nextHistory, language);
    const elapsed = performance.now() - startedAt;
    const remainingDelay = Math.max(0, 520 - elapsed);

    window.setTimeout(() => {
      setThinking(false);
      setBrainMode(result.source);

      if (result.mood === 'happy') {
        setRobotMood('happy');
      } else if (result.mood === 'focused') {
        setRobotMood('focused');
      } else {
        setRobotMood('neutral');
      }

      const botId = `bot-${Date.now()}`;
      const words = result.reply.split(' ');
      let wordIndex = 0;

      setMessages((prev) => [
        ...prev,
        {
          id: botId,
          role: 'bot',
          text: '',
          time: nowTimeLabel(),
          actions: result.actions,
        },
      ]);

      // Start synchronized voice & caption playback
      speak(result.speechText, {
        language,
        caption: result.speechText,
      });

      streamTimerRef.current = window.setInterval(() => {
        wordIndex += 2;
        const partial = words.slice(0, wordIndex).join(' ');
        setMessages((prev) =>
          prev.map((m) => (m.id === botId ? { ...m, text: partial } : m)),
        );

        if (wordIndex >= words.length) {
          window.clearInterval(streamTimerRef.current);
          streamTimerRef.current = undefined;
        }
      }, 34);
    }, remainingDelay);
  };

  const {
    isSupported: micSupported,
    isListening,
    errorMsg: micError,
    clearError: clearMicError,
    startListening,
    stopListening,
  } = useVoiceInput({
    onInterim: (transcript) => {
      setInput(transcript);
    },
    onFinal: (transcript) => {
      setInput(transcript);
      // 1.0s review pulse so misheard words can be edited or cancelled before auto-send
      setReviewPending(true);
      reviewTimerRef.current = window.setTimeout(() => {
        setReviewPending(false);
        void sendQuery(transcript);
      }, 1000);
    },
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendQuery(input);
  };

  const handleClear = () => {
    stop();
    resetBrainMemory();
    if (streamTimerRef.current !== undefined) {
      window.clearInterval(streamTimerRef.current);
    }
    setThinking(false);
    setMessages([buildWelcomeMessage(isTamil)]);
  };

  const handleCopyReply = async (msg: ChatMessage) => {
    try {
      await navigator.clipboard.writeText(msg.text);
      setCopiedId(msg.id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore clipboard error
    }
  };

  const starterChips = isTamil ? STARTER_CHIPS_TA : STARTER_CHIPS_EN;

  return (
    <div
      data-no-robot-click="true"
      className="fixed right-4 bottom-4 z-40 sm:right-6 sm:bottom-6"
    >
      {!isChatOpen ? (
        <button
          type="button"
          onClick={() => setChatOpen(true)}
          className="glass-elevated group flex items-center gap-2.5 rounded-full px-4 py-2.5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--glass-border-hover)] cursor-pointer"
          aria-label="Open SIVA-BOT portfolio assistant"
        >
          <span className="relative flex h-7 w-7 items-center justify-center rounded-full bg-[var(--accent)]/15 text-[var(--accent)]">
            <Bot className="h-4 w-4" />
            <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-[var(--accent)] animate-pulse-dot" />
          </span>
          <span className="font-mono-tech text-xs font-medium tracking-wide text-[var(--text-primary)]">
            SIVA-BOT{' '}
            <span className="hidden sm:inline text-[var(--text-secondary)]">
              • {isTamil ? 'கேளுங்கள்' : 'Ask Me Anything'}
            </span>
          </span>
        </button>
      ) : (
        <section
          aria-label="SIVA-BOT Portfolio Assistant"
          className={`glass-elevated flex h-[520px] max-h-[78vh] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl sm:w-[390px] ${
            isTamil ? 'font-tamil' : ''
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[var(--glass-border)] px-4 py-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--accent)]/15 text-[var(--accent)]">
                <Bot className="h-4 w-4" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-display text-sm font-semibold text-[var(--text-primary)]">
                    SIVA-BOT
                  </span>
                  <span className="rounded-full border border-[var(--glass-border)] bg-[var(--pill-bg)] px-1.5 py-0.5 font-mono-tech text-[9px] text-[var(--accent)]">
                    {brainMode === 'ai' ? 'AI Live' : 'Local Brain'}
                  </span>
                </div>
                <div className="font-mono-tech text-[10px] text-[var(--accent)]">
                  {isListening
                    ? isTamil
                      ? 'கேட்கிறேன்...'
                      : 'LISTENING...'
                    : isThinking
                      ? isTamil
                        ? 'சிந்திக்கிறேன்...'
                        : 'THINKING...'
                      : isSpeaking
                        ? isTamil
                          ? 'பேசுகிறேன்...'
                          : 'SPEAKING...'
                        : isTamil
                          ? 'இருமொழி உதவியாளர்'
                          : 'BILINGUAL NEURAL CORE'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {/* Language Switch in Chat Header */}
              <button
                type="button"
                onClick={toggleLanguage}
                className="rounded-full border border-[var(--glass-border)] bg-[var(--pill-bg)] px-2 py-1 font-mono-tech text-[10px] font-medium text-[var(--accent)] transition-colors hover:border-[var(--glass-border-hover)] cursor-pointer"
                title="Switch EN / தமிழ்"
              >
                {language === 'en' ? 'EN' : 'தமிழ்'}
              </button>

              <button
                type="button"
                onClick={toggleMuted}
                aria-label={isMuted ? 'Unmute robot voice' : 'Mute robot voice'}
                title={isMuted ? 'Unmute voice' : 'Mute voice'}
                className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-white/10 hover:text-[var(--text-primary)] cursor-pointer"
              >
                {isMuted ? (
                  <VolumeX className="h-3.5 w-3.5" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5 text-[var(--accent)]" />
                )}
              </button>
              <button
                type="button"
                onClick={handleClear}
                aria-label="Clear chat history"
                title="Clear chat"
                className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-white/10 hover:text-[var(--text-primary)] cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  stop();
                  stopListening();
                  setChatOpen(false);
                }}
                aria-label="Close chat panel"
                className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-white/10 hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3.5 text-sm">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[var(--accent)] text-white'
                      : 'theme-pill'
                  }`}
                >
                  {msg.text}
                </div>

                <div className="mt-1 flex items-center gap-2 px-1">
                  <span className="font-mono-tech text-[9px] text-[var(--text-muted)]">
                    {msg.time}
                  </span>
                  {msg.role === 'bot' && msg.text && (
                    <button
                      type="button"
                      onClick={() => void handleCopyReply(msg)}
                      aria-label="Copy reply"
                      className="inline-flex items-center gap-1 font-mono-tech text-[9px] text-[var(--text-muted)] hover:text-[var(--accent)] cursor-pointer"
                    >
                      {copiedId === msg.id ? (
                        <>
                          <Check className="h-2.5 w-2.5 text-emerald-400" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-2.5 w-2.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                {msg.role === 'bot' && msg.actions && msg.actions.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {msg.actions.map((chip) => (
                      <button
                        key={chip.label}
                        type="button"
                        onClick={() => handleActionChip(chip)}
                        className="font-mono-tech rounded-full border border-[var(--glass-border)] bg-[var(--pill-bg)] px-2.5 py-1 text-[10px] text-[var(--accent)] transition-colors hover:border-[var(--glass-border-hover)] cursor-pointer"
                      >
                        {isTamil && chip.labelTa ? chip.labelTa : chip.label} →
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {isThinking && (
              <div className="flex items-start">
                <div className="theme-pill flex items-center gap-1.5 rounded-2xl px-3.5 py-2.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)] animate-pulse" />
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)] animate-pulse [animation-delay:150ms]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)] animate-pulse [animation-delay:300ms]" />
                </div>
              </div>
            )}

            {isSpeaking && (
              <div className="flex justify-start">
                <button
                  type="button"
                  onClick={stop}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--glass-border)] px-2.5 py-1 font-mono-tech text-[10px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <Square className="h-2.5 w-2.5 fill-current text-[var(--accent)]" />
                  <span>{isTamil ? 'பேச்சை நிறுத்து' : 'Stop Speaking'}</span>
                </button>
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          {/* Starter Chips */}
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-t border-[var(--glass-border)] px-3 py-2">
            {starterChips.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => void sendQuery(chip)}
                className="shrink-0 rounded-full border border-[var(--glass-border)] bg-[var(--pill-bg)] px-2.5 py-1 font-mono-tech text-[10px] text-[var(--text-secondary)] transition-colors hover:border-[var(--glass-border-hover)] hover:text-[var(--accent)] cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Inline Mic Error / Review Banner */}
          {(micError || reviewPending) && (
            <div className="flex items-center justify-between gap-2 border-t border-[var(--glass-border)] bg-[var(--pill-bg)] px-3 py-1.5 text-[11px]">
              <span className="text-[var(--text-secondary)]">
                {micError
                  ? micError
                  : isTamil
                    ? 'திருத்த வேண்டுமா? தட்டச்சு செய்யவும் அல்லது அனுப்பவும்...'
                    : 'Review voice text — edit or sending in 1s...'}
              </span>
              <button
                type="button"
                onClick={() => {
                  clearMicError();
                  if (reviewTimerRef.current !== undefined) {
                    window.clearTimeout(reviewTimerRef.current);
                    reviewTimerRef.current = undefined;
                  }
                  setReviewPending(false);
                }}
                className="font-mono-tech text-[10px] text-[var(--accent)] cursor-pointer"
              >
                {isTamil ? 'ரத்து' : 'Dismiss'}
              </button>
            </div>
          )}

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[var(--glass-border)] px-3 py-2.5"
          >
            {micSupported ? (
              <button
                type="button"
                onClick={isListening ? stopListening : startListening}
                aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
                title={
                  isListening
                    ? 'Stop listening'
                    : isTamil
                      ? 'தமிழில் பேச மைக் அழுத்தவும்'
                      : 'Speak to SIVA-BOT'
                }
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                  isListening
                    ? 'border-[var(--accent)] bg-[var(--accent)]/20 text-[var(--accent)] animate-pulse'
                    : 'border-[var(--glass-border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {isListening ? (
                  <MicOff className="h-4 w-4" />
                ) : (
                  <Mic className="h-4 w-4" />
                )}
              </button>
            ) : (
              <span
                title="Voice input works in Chrome / Edge / Safari"
                className="hidden sm:inline-flex font-mono-tech text-[9px] text-[var(--text-muted)]"
              >
                Chrome/Edge Mic
              </span>
            )}

            <input
              type="text"
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                if (reviewPending && reviewTimerRef.current !== undefined) {
                  window.clearTimeout(reviewTimerRef.current);
                  reviewTimerRef.current = undefined;
                  setReviewPending(false);
                }
              }}
              placeholder={
                isTamil
                  ? 'DCCF, Robocon, AI பற்றி கேளுங்கள்...'
                  : 'Ask about DCCF, Robocon, AI...'
              }
              className="flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
            />

            <button
              type="submit"
              disabled={!input.trim() || isThinking}
              aria-label="Send message"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-white transition-opacity disabled:opacity-40 cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
