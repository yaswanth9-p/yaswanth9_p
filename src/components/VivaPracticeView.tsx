import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Search,
} from 'lucide-react';
import type { VivaQuestionRecord } from '../types.ts';

interface VivaPracticeViewProps {
  questions: VivaQuestionRecord[];
  subjectName: string;
}

export function VivaPracticeView({
  questions,
  subjectName,
}: VivaPracticeViewProps) {
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answerVisible, setAnswerVisible] = useState(false);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(questions.map((q) => q.category)))],
    [questions]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return questions.filter((item) => {
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [questions, categoryFilter, search]);

  const safeIndex = filtered.length > 0 ? Math.min(currentIndex, filtered.length - 1) : 0;
  const active = filtered[safeIndex];

  return (
    <div className="space-y-6">
      {/* Filter Header */}
      <div className="rounded-2xl bg-white dark:bg-[#14161B] border border-zinc-200/80 dark:border-zinc-800/80 p-5 sm:p-6 space-y-4">
        <div>
          <h3 className="font-display text-xl font-semibold text-zinc-950 dark:text-white">
            {subjectName} Viva Practice
          </h3>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5 tabular-nums">
            {questions.length} viva questions · Search by concept or category
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentIndex(0);
                setAnswerVisible(false);
              }}
              placeholder="Search viva questions by concept or module..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50/70 dark:bg-zinc-900/70 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-[#0066CC]"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setCurrentIndex(0);
              setAnswerVisible(false);
            }}
            className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-800 dark:text-zinc-200"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Flashcard Stage */}
      {!active ? (
        <div className="rounded-2xl bg-white dark:bg-[#14161B] border border-zinc-200/80 dark:border-zinc-800/80 p-12 text-center">
          <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
            No viva questions match the current filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategoryFilter('All');
              setSearch('');
            }}
            className="mt-3 text-xs font-medium text-[#0066CC] dark:text-[#6BB5FF] hover:underline cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 rounded-2xl bg-white dark:bg-[#14161B] border border-zinc-200/80 dark:border-zinc-800/80 p-6 sm:p-8 flex flex-col justify-between min-h-[340px]">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                <span>
                  {active.category} · {active.difficulty}
                </span>
                <span className="font-mono tabular-nums">
                  Question {safeIndex + 1} / {filtered.length}
                </span>
              </div>

              <h4 className="font-display text-xl sm:text-2xl font-semibold text-zinc-950 dark:text-white mt-5 leading-snug">
                {active.question}
              </h4>

              {answerVisible ? (
                <div className="mt-6 pt-5 border-t border-zinc-100 dark:border-zinc-800/80">
                  <div className="text-xs font-semibold text-[#0066CC] dark:text-[#6BB5FF]">
                    Reference Viva Answer
                  </div>
                  <p className="text-sm sm:text-base text-zinc-700 dark:text-zinc-200 mt-2 leading-relaxed">
                    {active.answer}
                  </p>
                </div>
              ) : (
                <div className="mt-8 py-6 text-center rounded-xl border border-dashed border-zinc-200 dark:border-zinc-800 text-xs text-zinc-500 dark:text-zinc-400">
                  Formulate your oral answer first, then click Reveal Answer to verify key points.
                </div>
              )}
            </div>

            <div className="mt-8 pt-5 border-t border-zinc-100 dark:border-zinc-800/80 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAnswerVisible((prev) => !prev)}
                  className="px-4 py-2 rounded-xl bg-[#0066CC] hover:bg-[#0055B3] text-white text-xs font-medium flex items-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  {answerVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  <span>{answerVisible ? 'Hide Answer' : 'Reveal Answer'}</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safeIndex === 0}
                  onClick={() => {
                    setCurrentIndex((prev) => Math.max(0, prev - 1));
                    setAnswerVisible(false);
                  }}
                  className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-700 dark:text-zinc-200 disabled:opacity-40 flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  disabled={safeIndex >= filtered.length - 1}
                  onClick={() => {
                    setCurrentIndex((prev) => Math.min(filtered.length - 1, prev + 1));
                    setAnswerVisible(false);
                  }}
                  className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-700 dark:text-zinc-200 disabled:opacity-40 flex items-center gap-1 cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Question Navigator Grid */}
          <aside className="lg:col-span-4 rounded-2xl bg-white dark:bg-[#14161B] border border-zinc-200/80 dark:border-zinc-800/80 p-5">
            <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-3">
              Question Navigator
            </div>
            <div className="grid grid-cols-5 gap-2">
              {filtered.map((q, idx) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    setCurrentIndex(idx);
                    setAnswerVisible(false);
                  }}
                  className={`h-10 rounded-xl text-xs font-mono tabular-nums font-medium border transition-colors cursor-pointer ${
                    idx === safeIndex
                      ? 'bg-[#0066CC] border-[#0066CC] text-white'
                      : 'border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
