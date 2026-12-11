import React, { useState } from 'react';
import { AlertTriangle, Bot, Loader2, Send, Sparkles } from 'lucide-react';
import type { AIInsightsResponse } from '../types';

interface TerraAssistantProps {
  aiResponse: AIInsightsResponse | null;
  loading: boolean;
  language: 'en' | 'hi';
  onLanguageChange: (lang: 'en' | 'hi') => void;
  onAsk: (question?: string) => void;
}

const SAMPLE_QUESTIONS = [
  'What does the vegetation index indicate?',
  'Does this region show signs of sparse vegetation?',
  'What should a farmer investigate?',
  'How should I interpret the current weather information?',
  'Explain this analysis in simple language.',
];

export const TerraAssistant: React.FC<TerraAssistantProps> = ({
  aiResponse,
  loading,
  language,
  onLanguageChange,
  onAsk,
}) => {
  const [question, setQuestion] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAsk(question.trim() || undefined);
  };

  return (
    <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-[#10B981]">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[#F8FAFC]">
              Terra Assistant (Gemini AI)
            </h3>
            <p className="text-xs text-[#94A3B8]">
              Evidence-grounded agricultural interpretation
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg bg-[#0F172A] border border-slate-700 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => onLanguageChange('en')}
              className={`px-2.5 py-1 rounded-md font-medium ${
                language === 'en'
                  ? 'bg-[#10B981] text-slate-950'
                  : 'text-[#94A3B8] hover:text-white'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onLanguageChange('hi')}
              className={`px-2.5 py-1 rounded-md font-medium ${
                language === 'hi'
                  ? 'bg-[#10B981] text-slate-950'
                  : 'text-[#94A3B8] hover:text-white'
              }`}
            >
              हिन्दी
            </button>
          </div>

          <button
            type="button"
            onClick={() => onAsk(undefined)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-[#38BDF8] text-xs font-medium disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            Generate Insights
          </button>
        </div>
      </div>

      {/* Sample Question Chips */}
      <div className="flex flex-wrap gap-1.5">
        {SAMPLE_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            disabled={loading}
            onClick={() => {
              setQuestion(q);
              onAsk(q);
            }}
            className="text-[11px] px-2.5 py-1 rounded-full bg-[#0F172A] border border-slate-700/80 text-[#94A3B8] hover:text-[#F8FAFC] hover:border-slate-500 transition-colors"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Custom Question Form */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask Terra Assistant about these NDVI & weather observations..."
          className="flex-1 bg-[#0F172A] border border-slate-700 rounded-lg px-3 py-2 text-sm text-[#F8FAFC] placeholder:text-slate-500 focus:outline-none focus:border-[#10B981]"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-3.5 py-2 rounded-lg bg-[#10B981] hover:bg-emerald-600 text-slate-950 font-medium text-sm inline-flex items-center gap-1.5 disabled:opacity-60"
        >
          <Send className="w-4 h-4" />
          Ask
        </button>
      </form>

      {/* AI Output */}
      {loading && (
        <div className="p-4 rounded-lg bg-[#0F172A] border border-slate-800 text-xs text-[#94A3B8] flex items-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-[#10B981]" />
          Generating evidence-grounded insights with Gemini...
        </div>
      )}

      {!loading && aiResponse && (
        <div className="space-y-3">
          {aiResponse.status === 'ok' && aiResponse.insights ? (
            <div className="space-y-3">
              {aiResponse.insights.answer && (
                <div className="p-3.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-sm">
                  <div className="text-xs font-semibold text-[#10B981] mb-1">
                    Direct Answer
                  </div>
                  <p className="text-[#F8FAFC] leading-relaxed">
                    {aiResponse.insights.answer}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-[#0F172A] border border-slate-800">
                  <div className="font-semibold text-[#10B981] mb-1">
                    1. Vegetation Condition Summary
                  </div>
                  <p className="text-[#94A3B8] leading-relaxed">
                    {aiResponse.insights.vegetation_summary}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-[#0F172A] border border-slate-800">
                  <div className="font-semibold text-[#F59E0B] mb-1">
                    2. Potential Environmental Concerns
                  </div>
                  <p className="text-[#94A3B8] leading-relaxed">
                    {aiResponse.insights.environmental_concerns}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-[#0F172A] border border-slate-800">
                  <div className="font-semibold text-[#38BDF8] mb-1">
                    3. Relevant Weather Observations
                  </div>
                  <p className="text-[#94A3B8] leading-relaxed">
                    {aiResponse.insights.weather_observations}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-[#0F172A] border border-slate-800">
                  <div className="font-semibold text-[#F8FAFC] mb-1">
                    4. Practical Monitoring Recommendations
                  </div>
                  <p className="text-[#94A3B8] leading-relaxed">
                    {aiResponse.insights.monitoring_recommendations}
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-[#0F172A] border border-slate-800 text-xs">
                <div className="font-semibold text-[#94A3B8] mb-1">
                  5. Data Limitations
                </div>
                <p className="text-[#94A3B8]">{aiResponse.insights.data_limitations}</p>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-[#F59E0B] mt-0.5" />
                <div>
                  <div className="font-semibold">Gemini AI Unavailable</div>
                  <div className="text-amber-200/80 mt-0.5">
                    {aiResponse.error || 'AI service is currently unavailable.'}
                  </div>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#0F172A] border border-slate-800 text-xs text-[#94A3B8]">
                {aiResponse.deterministic_summary}
              </div>
            </div>
          )}

          <p className="text-[11px] text-[#94A3B8] border-t border-slate-800 pt-2">
            {aiResponse.disclaimer}
          </p>
        </div>
      )}
    </div>
  );
};
