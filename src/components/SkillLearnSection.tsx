import React, { useMemo, useState } from 'react';
import { ArrowUpRight, CheckCircle2, Circle } from 'lucide-react';
import type { SkillPathRecord } from '../types.ts';

const DOMAINS = [
  'All',
  'Programming',
  'CS Fundamentals',
  'Development',
  'Data & AI',
  'Aptitude & Reasoning',
  'Career Skills',
  'Certifications',
  'Roadmap',
];

interface SkillLearnSectionProps {
  skills: SkillPathRecord[];
  onToggleSkillTopic: (skillId: number, topicIndex: number) => Promise<void>;
}

export function SkillLearnSection({
  skills,
  onToggleSkillTopic,
}: SkillLearnSectionProps) {
  const [domain, setDomain] = useState('All');
  const [levelFilter, setLevelFilter] = useState('All');

  const filtered = useMemo(() => {
    return skills.filter((s) => {
      if (domain !== 'All' && s.domain !== domain) return false;
      if (levelFilter !== 'All' && s.level !== levelFilter) return false;
      return true;
    });
  }, [skills, domain, levelFilter]);

  const progressSummary = useMemo(() => {
    const totalSubtopics = skills.reduce((acc, s) => acc + s.topicsJson.length, 0);
    const doneSubtopics = skills.reduce(
      (acc, s) => acc + s.topicsJson.filter((t) => t.completed).length,
      0
    );
    return {
      doneSubtopics,
      totalSubtopics,
      pct: totalSubtopics > 0 ? Math.round((doneSubtopics / totalSubtopics) * 100) : 0,
      completedPaths: skills.filter((s) => s.status === 'Completed').length,
    };
  }, [skills]);

  return (
    <div className="space-y-8 pb-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
            Skill Learn
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Structured learning tracks spanning Programming, CS Fundamentals, Full Stack, Data & AI, Aptitude, Certifications, and Career Roadmaps.
          </p>
        </div>

        <div className="text-right tabular-nums">
          <div className="text-xs text-zinc-500 dark:text-zinc-400">Overall Skill Mastery</div>
          <div className="font-display text-2xl font-bold text-zinc-950 dark:text-white">
            {progressSummary.pct}%{' '}
            <span className="text-xs font-normal text-zinc-500 dark:text-zinc-400">
              ({progressSummary.doneSubtopics}/{progressSummary.totalSubtopics} milestones)
            </span>
          </div>
        </div>
      </div>

      {/* Domain Tabs & Level Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex flex-wrap items-center gap-1.5">
          {DOMAINS.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDomain(d)}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                domain === d
                  ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                  : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
              }`}
            >
              {d === 'Roadmap' ? 'Learning Roadmaps' : d}
            </button>
          ))}
        </div>

        <select
          value={levelFilter}
          onChange={(e) => setLevelFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-[#14161B] text-xs font-medium text-zinc-800 dark:text-zinc-200"
        >
          <option value="All">All Levels</option>
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>
      </div>

      {/* Skill Tracks Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filtered.map((path) => {
          const done = path.topicsJson.filter((t) => t.completed).length;
          const total = path.topicsJson.length;
          const pct = total > 0 ? Math.round((done / total) * 100) : 0;

          return (
            <article
              key={path.id}
              className="rounded-2xl bg-white dark:bg-[#14161B] border border-zinc-200/80 dark:border-zinc-800/80 p-6 flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                  <span>
                    {path.domain} · {path.level} · {path.provider}
                  </span>
                  <span
                    className={`font-semibold ${
                      path.status === 'Completed'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-[#0066CC] dark:text-[#6BB5FF]'
                    }`}
                  >
                    {path.status}
                  </span>
                </div>

                <h2 className="font-display text-lg font-semibold text-zinc-950 dark:text-white mt-1.5">
                  {path.title}
                </h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1.5 leading-relaxed">
                  {path.summary}
                </p>

                {/* Progress Bar */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 tabular-nums mb-1.5">
                    <span>
                      {done} of {total} topics completed
                    </span>
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">{pct}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#0066CC] dark:bg-[#3B9EFF] transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                {/* Interactive Milestones */}
                <div className="mt-4 space-y-2">
                  {path.topicsJson.map((topic, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => onToggleSkillTopic(path.id, idx)}
                      className="w-full text-left flex items-start gap-2.5 py-1.5 hover:opacity-80 transition-opacity cursor-pointer"
                    >
                      <span className="mt-0.5 shrink-0">
                        {topic.completed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Circle className="w-4 h-4 text-zinc-300 dark:text-zinc-600" />
                        )}
                      </span>
                      <span
                        className={`text-sm ${
                          topic.completed
                            ? 'text-zinc-500 dark:text-zinc-400 line-through'
                            : 'text-zinc-800 dark:text-zinc-200'
                        }`}
                      >
                        {topic.title}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {path.externalUrl && (
                <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-end">
                  <a
                    href={path.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-[#0066CC] dark:text-[#6BB5FF] hover:underline flex items-center gap-1"
                  >
                    <span>Open External Track</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
