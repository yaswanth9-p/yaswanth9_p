import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Play,
  Terminal,
} from 'lucide-react';
import type { LabExperimentRecord } from '../types.ts';

interface PracticalLabViewProps {
  experiments: LabExperimentRecord[];
}

export function PracticalLabView({ experiments }: PracticalLabViewProps) {
  const [selectedId, setSelectedId] = useState<number>(experiments[0]?.id || 0);
  const [copied, setCopied] = useState(false);
  const [showOutput, setShowOutput] = useState(true);
  const [revealedViva, setRevealedViva] = useState<Record<number, boolean>>({});

  const selected = useMemo(
    () => experiments.find((e) => e.id === selectedId) || experiments[0],
    [experiments, selectedId]
  );

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  const handleDownloadLabRecord = (exp: LabExperimentRecord) => {
    const content = [
      `# Experiment ${String(exp.experimentNumber).padStart(2, '0')}: ${exp.title}`,
      `Mohan Babu University · School of Computing · Data Science Laboratory\n`,
      `## Aim\n${exp.aim}\n`,
      `## Requirements\n${exp.requirements}\n`,
      `## Theory\n${exp.theory}\n`,
      `## Algorithm / Procedure\n${exp.algorithm}\n`,
      `## Python Source Code\n\`\`\`python\n${exp.sourceCode}\n\`\`\`\n`,
      `## Output\n\`\`\`text\n${exp.expectedOutput}\n\`\`\`\n`,
      `## Result\n${exp.result}\n`,
      `## Viva Questions\n${exp.vivaQuestionsJson
        .map((v, i) => `${i + 1}. Q: ${v.question}\n   A: ${v.answer}`)
        .join('\n')}`,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `MBU_DS_Experiment_${String(exp.experimentNumber).padStart(2, '0')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!selected) {
    return (
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#14161B] p-12 text-center text-sm text-zinc-500">
        No laboratory experiments recorded yet.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-xl font-semibold text-zinc-950 dark:text-white">
            Practical Laboratory · 10 Python Experiments
          </h3>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5 tabular-nums">
            {experiments.length} Python laboratory experiments · Complete aim, theory, source code, output & viva
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Experiment Directory */}
        <aside className="lg:col-span-4 rounded-2xl bg-white dark:bg-[#14161B] border border-zinc-200/80 dark:border-zinc-800/80 overflow-hidden">
          <div className="px-4 py-3 border-b border-zinc-100 dark:border-zinc-800/80 text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Experiment Index
          </div>
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
            {experiments.map((exp) => {
              const active = exp.id === selected.id;
              return (
                <button
                  key={exp.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(exp.id);
                    setRevealedViva({});
                  }}
                  className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0066CC]/8 dark:bg-[#3B9EFF]/15'
                      : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/40'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-mono text-zinc-500 dark:text-zinc-400 tabular-nums">
                      Experiment {String(exp.experimentNumber).padStart(2, '0')}
                    </div>
                    <div
                      className={`text-sm font-medium mt-0.5 leading-snug ${
                        active
                          ? 'text-[#0066CC] dark:text-[#6BB5FF]'
                          : 'text-zinc-900 dark:text-zinc-100'
                      }`}
                    >
                      {exp.title}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Active Experiment Workspace */}
        <article className="lg:col-span-8 rounded-2xl bg-white dark:bg-[#14161B] border border-zinc-200/80 dark:border-zinc-800/80 p-6 sm:p-7 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-zinc-100 dark:border-zinc-800/80">
            <div>
              <div className="text-xs font-mono text-[#0066CC] dark:text-[#6BB5FF] tabular-nums">
                Experiment {String(selected.experimentNumber).padStart(2, '0')} · Data Science Laboratory
              </div>
              <h4 className="font-display text-2xl font-semibold text-zinc-950 dark:text-white mt-1">
                {selected.title}
              </h4>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleDownloadLabRecord(selected)}
                className="px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-800 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                <span>Download Record</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-sm">
            <div>
              <h5 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Aim</h5>
              <p className="text-zinc-800 dark:text-zinc-200 mt-1.5 leading-relaxed">
                {selected.aim}
              </p>
            </div>
            <div>
              <h5 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                Software & Environment Requirements
              </h5>
              <p className="text-zinc-800 dark:text-zinc-200 mt-1.5 leading-relaxed">
                {selected.requirements}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-zinc-100 dark:border-zinc-800/80 text-sm">
            <div>
              <h5 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Theory</h5>
              <p className="text-zinc-700 dark:text-zinc-300 mt-1.5 leading-relaxed">
                {selected.theory}
              </p>
            </div>
            <div>
              <h5 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                Algorithm / Procedure
              </h5>
              <p className="text-zinc-700 dark:text-zinc-300 mt-1.5 leading-relaxed whitespace-pre-line">
                {selected.algorithm}
              </p>
            </div>
          </div>

          {/* Python Source Code Block */}
          <div className="rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800">
            <div className="px-4 py-2.5 bg-zinc-900 text-zinc-200 flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 font-mono">
                <Terminal className="w-3.5 h-3.5 text-[#3B9EFF]" />
                <span>experiment_{String(selected.experimentNumber).padStart(2, '0')}.py</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowOutput((prev) => !prev)}
                  className="px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 flex items-center gap-1.5 cursor-pointer"
                >
                  <Play className="w-3 h-3 text-emerald-400" />
                  <span>{showOutput ? 'Hide Output' : 'Verify Output'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleCopyCode(selected.sourceCode)}
                  className="px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 flex items-center gap-1.5 cursor-pointer"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copied ? 'Copied' : 'Copy Code'}</span>
                </button>
              </div>
            </div>
            <pre className="p-4 bg-[#0D1017] text-zinc-100 text-xs sm:text-[13px] leading-relaxed overflow-x-auto font-mono">
              <code>{selected.sourceCode}</code>
            </pre>
            {showOutput && (
              <div className="border-t border-zinc-800 bg-zinc-950 p-4">
                <div className="text-[11px] font-mono text-emerald-400 mb-2">
                  Verified Console Output
                </div>
                <pre className="text-xs text-zinc-300 font-mono overflow-x-auto leading-relaxed">
                  {selected.expectedOutput}
                </pre>
              </div>
            )}
          </div>

          <div className="pt-2 text-sm">
            <h5 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Result</h5>
            <p className="text-zinc-800 dark:text-zinc-200 mt-1 leading-relaxed">
              {selected.result}
            </p>
          </div>

          {/* Experiment Viva Questions */}
          {selected.vivaQuestionsJson.length > 0 && (
            <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800/80 space-y-3">
              <h5 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                Experiment Viva Questions
              </h5>
              {selected.vivaQuestionsJson.map((v, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 p-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                      {idx + 1}. {v.question}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedViva((prev) => ({ ...prev, [idx]: !prev[idx] }))
                      }
                      className="text-xs font-medium text-[#0066CC] dark:text-[#6BB5FF] hover:underline shrink-0 cursor-pointer"
                    >
                      {revealedViva[idx] ? 'Hide Answer' : 'Reveal Answer'}
                    </button>
                  </div>
                  {revealedViva[idx] && (
                    <p className="text-sm text-zinc-600 dark:text-zinc-300 mt-2.5 pt-2.5 border-t border-zinc-100 dark:border-zinc-800 leading-relaxed">
                      {v.answer}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </article>
      </div>
    </div>
  );
}
