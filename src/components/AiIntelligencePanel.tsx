import React, { useEffect, useState } from 'react';
import {
  Sparkles,
  Send,
  RefreshCw,
  ArrowUpRight,
  TrendingUp,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import type { BusinessObservation, NavSection } from '../types';

interface AiIntelligencePanelProps {
  observations: BusinessObservation[];
  onNavigate: (section: NavSection) => void;
  fullPage?: boolean;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

const SUGGESTED_PROMPTS = [
  'Which projects are most profitable right now?',
  'Summarize overdue payments and collection risk',
  'Which service line should we scale next quarter?',
  'Which leads need immediate follow-up today?',
];

export const AiIntelligencePanel: React.FC<AiIntelligencePanelProps> = ({
  observations,
  onNavigate,
  fullPage = false,
}) => {
  const [dailySummary, setDailySummary] = useState<string>('');
  const [summaryLoading, setSummaryLoading] = useState<boolean>(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);

  const [question, setQuestion] = useState('');
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const fetchDailySummary = async () => {
    setSummaryLoading(true);
    setSummaryError(null);
    try {
      const res = await fetch('/api/ai/daily-summary');
      const data = (await res.json()) as { summary?: string; error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Unable to generate AI daily summary.');
      }
      setDailySummary(data.summary || '');
    } catch (err) {
      setSummaryError((err as Error).message);
    } finally {
      setSummaryLoading(false);
    }
  };

  useEffect(() => {
    fetchDailySummary();
  }, []);

  const askBiswazAi = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || chatLoading) return;

    const nextHistory: ChatMessage[] = [...chatHistory, { role: 'user', text: trimmed }];
    setChatHistory(nextHistory);
    setQuestion('');
    setChatLoading(true);
    setChatError(null);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: trimmed, history: chatHistory }),
      });
      const data = (await res.json()) as { answer?: string; error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'AI query failed.');
      }
      setChatHistory([...nextHistory, { role: 'assistant', text: data.answer || '' }]);
    } catch (err) {
      setChatError((err as Error).message);
    } finally {
      setChatLoading(false);
    }
  };

  const getToneText = (tone: BusinessObservation['tone']) => {
    switch (tone) {
      case 'success':
        return 'text-[#26D99B]';
      case 'warning':
        return 'text-[#FFB84D]';
      case 'danger':
        return 'text-[#FF5F76]';
      default:
        return 'text-[#16B9FF]';
    }
  };

  return (
    <section className="rounded-2xl bg-[#14264A]/85 backdrop-blur-md border border-[#397DFF]/25 p-5 lg:p-6 shadow-[0_12px_36px_rgba(7,19,41,0.55)]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#397DFF]/15">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#397DFF]/25 to-[#925BFF]/30 border border-[#925BFF]/40 flex items-center justify-center text-[#16B9FF]">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-display font-bold text-base tracking-wide text-[#F5F7FF]">
              BISWAZ AI INTELLIGENCE
            </h2>
            <p className="text-xs text-[#A8B7D5]">
              Live database-grounded intelligence &amp; executive conversational analyst
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={fetchDailySummary}
          disabled={summaryLoading}
          className="px-3.5 py-2 rounded-lg bg-[#192F5B] hover:bg-[#397DFF]/25 border border-[#397DFF]/30 text-xs font-medium text-[#F5F7FF] flex items-center gap-2 transition-colors self-start sm:self-auto whitespace-nowrap shrink-0 disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-[#16B9FF] ${summaryLoading ? 'animate-spin' : ''}`} />
          <span>Refresh Daily Briefing</span>
        </button>
      </div>

      {/* Daily AI Executive Summary */}
      <div className="mt-4 rounded-xl bg-[#192F5B]/80 border border-[#397DFF]/20 p-4">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-xs font-semibold text-[#16B9FF] flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5" />
            AI-Generated Daily Business Summary
          </span>
          <span className="text-[11px] text-[#A8B7D5] font-mono">
            {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </span>
        </div>
        {summaryLoading ? (
          <div className="flex items-center gap-2 text-xs text-[#A8B7D5] py-1">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#16B9FF]" />
            <span>Synthesizing live CRM, project, and ledger records...</span>
          </div>
        ) : summaryError ? (
          <div className="flex items-start gap-2 text-xs text-[#FFB84D] py-1">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{summaryError}</span>
          </div>
        ) : (
          <p className="text-[13px] leading-relaxed text-[#F5F7FF]/95">
            {dailySummary || 'Click Refresh Daily Briefing to generate an executive summary.'}
          </p>
        )}
      </div>

      {/* 5 Core Database-Backed Observations */}
      <div className={`grid grid-cols-1 md:grid-cols-2 ${fullPage ? 'xl:grid-cols-3' : 'xl:grid-cols-5'} gap-3 mt-4`}>
        {observations.map((obs) => (
          <button
            key={obs.id}
            type="button"
            onClick={() => onNavigate(obs.targetSection)}
            className="text-left rounded-xl bg-[#192F5B]/65 hover:bg-[#192F5B] border border-[#397DFF]/20 hover:border-[#16B9FF]/45 p-3.5 transition-all group flex flex-col justify-between gap-2.5"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className={`text-[11px] font-mono font-semibold tabular-nums ${getToneText(obs.tone)}`}>
                  {obs.metric}
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#A8B7D5] group-hover:text-[#16B9FF] transition-colors shrink-0" />
              </div>
              <div className="text-xs font-semibold text-[#F5F7FF] leading-snug mb-1">
                {obs.question}
              </div>
              <p className="text-[12px] text-[#A8B7D5] leading-relaxed">{obs.answer}</p>
            </div>
          </button>
        ))}
      </div>

      {/* Conversational AI Interface */}
      <div className="mt-5 pt-4 border-t border-[#397DFF]/15">
        {chatHistory.length > 0 && (
          <div className={`space-y-3 mb-4 overflow-y-auto pr-1 ${fullPage ? 'max-h-96' : 'max-h-64'}`}>
            {chatHistory.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-4 py-2.5 text-[13px] leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[#397DFF]/25 border border-[#397DFF]/40 text-[#F5F7FF]'
                      : 'bg-[#080F20]/90 border border-[#925BFF]/30 text-[#F5F7FF]/95 whitespace-pre-wrap'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {chatLoading && (
              <div className="flex justify-start">
                <div className="rounded-xl px-4 py-2.5 bg-[#080F20]/90 border border-[#925BFF]/30 text-xs text-[#A8B7D5] flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#925BFF]" />
                  <span>Analyzing live BISWAZ database records...</span>
                </div>
              </div>
            )}
          </div>
        )}

        {chatError && (
          <div className="mb-3 rounded-lg bg-[#FF5F76]/10 border border-[#FF5F76]/30 px-3.5 py-2 text-xs text-[#FF5F76] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{chatError}</span>
          </div>
        )}

        {/* Quick Prompts */}
        <div className="flex flex-wrap gap-2 mb-3">
          {SUGGESTED_PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => askBiswazAi(p)}
              disabled={chatLoading}
              className="px-3 py-1.5 rounded-lg bg-[#080F20]/80 hover:bg-[#192F5B] border border-[#397DFF]/20 hover:border-[#16B9FF]/45 text-[11px] text-[#A8B7D5] hover:text-[#F5F7FF] transition-colors"
            >
              {p}
            </button>
          ))}
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            askBiswazAi(question);
          }}
          className="flex items-center gap-2.5"
        >
          <div className="relative flex-1">
            <Sparkles className="w-4 h-4 text-[#925BFF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask BISWAZ AI anything about your business..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#080F20] border border-[#397DFF]/30 focus:border-[#16B9FF] text-[13px] text-[#F5F7FF] placeholder-[#A8B7D5]/60 focus:outline-none transition-colors"
            />
          </div>
          <button
            type="submit"
            disabled={chatLoading || !question.trim()}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#397DFF] to-[#16B9FF] hover:brightness-110 text-xs font-semibold text-[#F5F7FF] flex items-center gap-2 transition-all disabled:opacity-50 whitespace-nowrap shrink-0 shadow-[0_0_20px_rgba(57,125,255,0.3)]"
          >
            <span>Ask AI</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </section>
  );
};
