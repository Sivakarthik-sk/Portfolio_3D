import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Bot,
  Mic,
  MicOff,
  Send,
  Square,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { PORTFOLIO_PROFILE } from '../../data/portfolio';
import { queryPortfolioBrain, type BotActionChip } from '../../data/portfolioBrain';
import { scrollToSection } from '../../hooks/useLenisGsap';
import { useRobotSpeech } from '../../hooks/useRobotSpeech';
import { useSceneStore } from '../../store/useSceneStore';

interface ChatMessage {
  id: string;
  role: 'user' | 'bot';
  text: string;
  actions?: BotActionChip[];
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

const STARTER_CHIPS = [
  'Tell me about DCCF',
  'IDC Robocon Tokyo?',
  'Tech Stack',
  'Hire / Contact',
];

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'welcome-1',
    role: 'bot',
    text: `Hi! I'm SIVA-BOT, Sivakarthik's interactive 3D companion. Ask me about DCCF, IDC Robocon '26 in Tokyo, SIVA, SENTINEL-X, or Summer 2027 availability.`,
    actions: [{ label: 'Preview Resume', type: 'resume' }],
  },
];

export function RobotChatbot() {
  const isChatOpen = useSceneStore((s) => s.isChatOpen);
  const setChatOpen = useSceneStore((s) => s.setChatOpen);
  const isThinking = useSceneStore((s) => s.isThinking);
  const setThinking = useSceneStore((s) => s.setThinking);
  const isSpeaking = useSceneStore((s) => s.isSpeaking);
  const isMuted = useSceneStore((s) => s.isMuted);
  const toggleMuted = useSceneStore((s) => s.toggleMuted);
  const setResumeOpen = useSceneStore((s) => s.setResumeOpen);
  const setSelectedProjectId = useSceneStore((s) => s.setSelectedProjectId);
  const showToast = useSceneStore((s) => s.showToast);

  const { speak, stop } = useRobotSpeech();

  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);

  const scrollEndRef = useRef<HTMLDivElement>(null);
  const streamTimerRef = useRef<number | undefined>(undefined);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const speechRecCtor =
    typeof window !== 'undefined'
      ? ((
          window as unknown as {
            SpeechRecognition?: new () => SpeechRecognitionInstance;
            webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
          }
        ).SpeechRecognition ??
        (
          window as unknown as {
            webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
          }
        ).webkitSpeechRecognition)
      : undefined;

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking, isChatOpen]);

  useEffect(() => {
    return () => {
      if (streamTimerRef.current !== undefined) {
        window.clearInterval(streamTimerRef.current);
      }
      recognitionRef.current?.stop();
    };
  }, []);

  const handleActionChip = async (chip: BotActionChip) => {
    if (chip.type === 'resume') {
      setResumeOpen(true);
    } else if (chip.type === 'scroll' && chip.target) {
      scrollToSection(chip.target);
    } else if (chip.type === 'project' && chip.target) {
      setSelectedProjectId(chip.target);
    } else if (chip.type === 'copyEmail') {
      try {
        await navigator.clipboard.writeText(PORTFOLIO_PROFILE.email);
        showToast(`Copied ${PORTFOLIO_PROFILE.email}`);
      } catch {
        showToast(PORTFOLIO_PROFILE.email);
      }
    }
  };

  const sendQuery = async (rawText: string) => {
    const query = rawText.trim();
    if (!query || isThinking) return;

    if (streamTimerRef.current !== undefined) {
      window.clearInterval(streamTimerRef.current);
      streamTimerRef.current = undefined;
    }
    stop();

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: query,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setThinking(true);

    const startedAt = performance.now();
    const reply = await queryPortfolioBrain(query);
    const elapsed = performance.now() - startedAt;
    const remainingDelay = Math.max(0, 550 - elapsed);

    window.setTimeout(() => {
      setThinking(false);

      const botId = `bot-${Date.now()}`;
      const words = reply.text.split(' ');
      let wordIndex = 0;

      setMessages((prev) => [
        ...prev,
        { id: botId, role: 'bot', text: '', actions: reply.actions },
      ]);

      // Start speech synthesis with visor equalizer when answer begins streaming
      if (!useSceneStore.getState().isMuted) {
        speak(reply.spokenSummary);
      }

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
      }, 36);
    }, remainingDelay);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendQuery(input);
  };

  const handleVoiceInput = () => {
    if (!speechRecCtor) return;
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const rec = new speechRecCtor();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript;
      if (transcript) {
        void sendQuery(transcript);
      }
    };
    rec.onerror = () => {
      setIsListening(false);
    };
    rec.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = rec;
    setIsListening(true);
    rec.start();
  };

  const handleClear = () => {
    stop();
    if (streamTimerRef.current !== undefined) {
      window.clearInterval(streamTimerRef.current);
    }
    setThinking(false);
    setMessages(INITIAL_MESSAGES);
  };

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
            SIVA-BOT <span className="hidden sm:inline text-[var(--text-secondary)]">• Ask Me Anything</span>
          </span>
        </button>
      ) : (
        <section
          aria-label="SIVA-BOT Portfolio Assistant"
          className="glass-elevated flex h-[520px] max-h-[78vh] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl sm:w-[380px]"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[var(--glass-border)] px-4 py-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--accent)]/15 text-[var(--accent)]">
                <Bot className="h-4 w-4" />
              </div>
              <div>
                <div className="font-display text-sm font-semibold text-[var(--text-primary)]">
                  SIVA-BOT
                </div>
                <div className="font-mono-tech text-[10px] text-[var(--accent)]">
                  {isThinking
                    ? 'THINKING...'
                    : isSpeaking
                      ? 'SPEAKING...'
                      : 'PORTFOLIO NEURAL CORE'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={toggleMuted}
                aria-label={isMuted ? 'Unmute robot voice' : 'Mute robot voice'}
                title={isMuted ? 'Unmute voice' : 'Mute voice'}
                className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-white/10 hover:text-[var(--text-primary)] cursor-pointer"
              >
                {isMuted ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4 text-[var(--accent)]" />
                )}
              </button>
              <button
                type="button"
                onClick={handleClear}
                aria-label="Clear chat history"
                title="Clear chat"
                className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-white/10 hover:text-[var(--text-primary)] cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  stop();
                  setChatOpen(false);
                }}
                aria-label="Close chat panel"
                className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-white/10 hover:text-[var(--text-primary)] cursor-pointer"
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

                {msg.role === 'bot' && msg.actions && msg.actions.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {msg.actions.map((chip) => (
                      <button
                        key={chip.label}
                        type="button"
                        onClick={() => void handleActionChip(chip)}
                        className="font-mono-tech rounded-full border border-[var(--glass-border)] bg-[var(--pill-bg)] px-2.5 py-1 text-[10px] text-[var(--accent)] transition-colors hover:border-[var(--glass-border-hover)] cursor-pointer"
                      >
                        {chip.label} →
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
                  <span>Stop Speaking</span>
                </button>
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          {/* Starter Chips */}
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-t border-[var(--glass-border)] px-3 py-2">
            {STARTER_CHIPS.map((chip) => (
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

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[var(--glass-border)] px-3 py-2.5"
          >
            {speechRecCtor && (
              <button
                type="button"
                onClick={handleVoiceInput}
                aria-label="Voice input"
                title="Speak to SIVA-BOT"
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                  isListening
                    ? 'border-[var(--accent)] bg-[var(--accent)]/20 text-[var(--accent)]'
                    : 'border-[var(--glass-border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {isListening ? (
                  <MicOff className="h-4 w-4" />
                ) : (
                  <Mic className="h-4 w-4" />
                )}
              </button>
            )}

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about DCCF, Robocon, AI..."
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
