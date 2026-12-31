import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AlertCircle, Loader2, MessageSquare, Send, X } from 'lucide-react';
import type { ChatMessage } from '../types/heritage';

const STARTER_PROMPTS = [
  'What is the best etiquette when visiting Pashupatinath Temple?',
  'Compare Kathmandu, Patan, and Bhaktapur Durbar Squares.',
  'When are Dashain and Indra Jatra celebrated?',
];

export function CulturalAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Namaste. I am the Cultural Curator for Nepal Cultural Vault. Ask me about ancient temples, festivals, Newari architecture, traditional crafts, or respectful travel etiquette.',
      timestamp: '',
    },
  ]);

  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [open]);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages, loading]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || loading) return;

    setError('');
    const userTurn: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const nextHistory = [...messages, userTurn];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: messages
            .filter((m) => m.id !== 'welcome')
            .slice(-8)
            .map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
      };

      if (!response.ok || !data.reply) {
        setError(data.error || 'The Cultural Curator could not reply right now.');
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply!,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch {
      setError('Connection error while contacting the Cultural Curator. Please retry.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div className="fixed bottom-5 right-5 z-[80]">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-[#FAF8F4] bg-[#1C1917] hover:bg-[#9E2A2B] rounded-full shadow-lg transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#9E2A2B]"
          aria-label="Open Cultural Curator assistant"
        >
          <MessageSquare className="w-4 h-4" aria-hidden="true" />
          <span className="hidden sm:inline whitespace-nowrap">Cultural Curator</span>
        </button>
      ) : (
        <section
          aria-label="Cultural Curator assistant"
          className="animate-fade-slide-up w-[calc(100vw-2.5rem)] sm:w-[390px] h-[520px] max-h-[80vh] flex flex-col bg-[#FAF8F4] border border-[#D6CEBE] rounded shadow-2xl overflow-hidden"
        >
          <header className="px-5 py-3.5 bg-[#1C1917] text-[#FAF8F4] flex items-center justify-between gap-3 shrink-0">
            <div>
              <h3 className="font-serif text-lg font-medium leading-tight">Cultural Curator</h3>
              <p className="text-[11px] text-[#D6CEBE]">Nepal Heritage Reference Assistant</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1.5 text-[#D6CEBE] hover:text-[#FAF8F4] transition-colors cursor-pointer"
              aria-label="Close Cultural Curator"
            >
              <X className="w-4 h-4" />
            </button>
          </header>

          <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[86%] px-3.5 py-2.5 rounded text-sm leading-relaxed whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-[#9E2A2B] text-[#FAF8F4]'
                      : 'bg-[#F2EDE4] text-[#1C1917] border border-[#E5DEC9]'
                  }`}
                >
                  {msg.text}
                </div>
                {msg.timestamp && (
                  <span className="mt-1 text-[10px] text-[#78716C] tabular-nums">
                    {msg.timestamp}
                  </span>
                )}
              </div>
            ))}

            {messages.length === 1 && !loading && (
              <div className="pt-2 space-y-1.5">
                <p className="text-[11px] text-[#78716C]">Suggested questions</p>
                {STARTER_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => void sendMessage(q)}
                    className="block w-full text-left px-3 py-2 text-xs text-[#44403C] bg-[#FAF8F4] border border-[#E5DEC9] hover:border-[#9E2A2B]/50 hover:text-[#1C1917] rounded transition-colors cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {loading && (
              <div className="flex items-center gap-2 text-xs text-[#78716C] py-1">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#9E2A2B]" aria-hidden="true" />
                <span>Consulting heritage notes...</span>
              </div>
            )}

            {error && (
              <div className="p-3 rounded bg-[#FAF8F4] border border-[#9E2A2B]/35 text-xs text-[#7A1E1F] flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#9E2A2B]" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-3 border-t border-[#E5DEC9] bg-[#FAF8F4] flex items-center gap-2 shrink-0"
          >
            <label htmlFor="curator-input" className="sr-only">
              Ask a question about Nepali culture
            </label>
            <input
              ref={inputRef}
              id="curator-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={1200}
              placeholder="Ask about a temple, festival, or route..."
              className="flex-1 min-w-0 px-3 py-2 text-sm bg-[#F2EDE4]/70 border border-[#D6CEBE] rounded text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:bg-[#FAF8F4] focus:border-[#9E2A2B]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex items-center justify-center w-9 h-9 rounded bg-[#9E2A2B] hover:bg-[#7A1E1F] disabled:opacity-45 text-[#FAF8F4] transition-colors shrink-0 cursor-pointer"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
