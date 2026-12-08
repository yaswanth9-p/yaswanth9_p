import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type {
  CourseModuleRecord,
  LabExperimentRecord,
  LibraryBootstrapData,
  ResourceRecord,
  SubjectSlug,
  SubjectTopicRecord,
} from '../types.ts';
import { PracticalLabView } from './PracticalLabView.tsx';
import { VivaPracticeView } from './VivaPracticeView.tsx';

type SubjectTab = 'modules' | 'topics' | 'lab' | 'viva' | 'resources';

interface SubjectsSectionProps {
  data: LibraryBootstrapData;
  activeSubject: SubjectSlug;
  onSelectSubject: (slug: SubjectSlug) => void;
  onToggleLesson?: (moduleId: number, lessonId: string) => Promise<void>;
  onToggleTopic?: (topicId: number) => Promise<void>;
  onCreateTopic: (payload: Record<string, unknown>) => Promise<boolean>;
  onToggleExperiment?: (experimentId: number) => Promise<void>;
  onToggleViva?: (vivaId: number) => Promise<void>;
  onOpenResource: (resource: ResourceRecord) => void;
  onCreateResource: (payload: Record<string, unknown>) => Promise<boolean>;
  onDeleteResource: (id: number) => Promise<void>;
}

export function SubjectsSection({
  data,
  activeSubject,
  onSelectSubject,
  onCreateTopic,
  onOpenResource,
  onCreateResource,
  onDeleteResource,
}: SubjectsSectionProps) {
  const [tab, setTab] = useState<SubjectTab>('modules');
  const [expandedModuleId, setExpandedModuleId] = useState<number | null>(null);
  const [selectedTopicId, setSelectedTopicId] = useState<number | null>(null);
  const [topicSearch, setTopicSearch] = useState('');
  const [resourceTypeFilter, setResourceTypeFilter] = useState('All');
  const [copiedTopicCode, setCopiedTopicCode] = useState(false);

  // Add Topic modal
  const [addTopicOpen, setAddTopicOpen] = useState(false);
  const [newTopic, setNewTopic] = useState({
    title: '',
    subtopics: '',
    notes: '',
    codeExample: '',
    diagramSummary: '',
    practicalExercise: '',
    externalUrl: '',
  });

  // Add Resource modal
  const [addResourceOpen, setAddResourceOpen] = useState(false);
  const [newResource, setNewResource] = useState({
    title: '',
    description: '',
    resourceType: 'PDF',
    topic: '',
    subtopic: '',
    tags: '',
    url: '',
  });

  const subject = useMemo(
    () => data.subjects.find((s) => s.slug === activeSubject) || data.subjects[0],
    [data.subjects, activeSubject]
  );

  const modules = useMemo<CourseModuleRecord[]>(
    () => data.courseModules.filter((m) => m.subjectSlug === activeSubject),
    [data.courseModules, activeSubject]
  );

  const topics = useMemo<SubjectTopicRecord[]>(
    () => data.subjectTopics.filter((t) => t.subjectSlug === activeSubject),
    [data.subjectTopics, activeSubject]
  );

  const filteredTopics = useMemo(() => {
    const q = topicSearch.trim().toLowerCase();
    if (!q) return topics;
    return topics.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.notes.toLowerCase().includes(q) ||
        t.subtopicsJson.some((s) => s.toLowerCase().includes(q))
    );
  }, [topics, topicSearch]);

  const activeTopic = useMemo(
    () => filteredTopics.find((t) => t.id === selectedTopicId) || filteredTopics[0] || null,
    [filteredTopics, selectedTopicId]
  );

  const experiments = useMemo<LabExperimentRecord[]>(
    () => data.labExperiments.filter((e) => e.subjectSlug === activeSubject),
    [data.labExperiments, activeSubject]
  );

  const subjectViva = useMemo(
    () => data.vivaQuestions.filter((v) => v.subjectSlug === activeSubject),
    [data.vivaQuestions, activeSubject]
  );

  const subjectResources = useMemo(
    () =>
      data.resources.filter((r) => {
        if (r.subjectSlug !== activeSubject) return false;
        if (resourceTypeFilter !== 'All' && r.resourceType !== resourceTypeFilter) return false;
        return true;
      }),
    [data.resources, activeSubject, resourceTypeFilter]
  );

  const totalPeriods = useMemo(
    () => modules.reduce((acc, m) => acc + m.periods, 0),
    [modules]
  );

  const handleSubjectSwitch = (slug: SubjectSlug) => {
    onSelectSubject(slug);
    setSelectedTopicId(null);
    setTopicSearch('');
    if (slug === 'cloud-computing' && tab === 'lab') {
      setTab('topics');
    }
  };

  const handleDownloadTopicSheet = (topic: SubjectTopicRecord) => {
    const body = [
      `# ${topic.title}`,
      `Subject: ${subject?.name} · Mohan Babu University\n`,
      `## Subtopics\n${topic.subtopicsJson.map((s) => `- ${s}`).join('\n')}\n`,
      `## Study Notes\n${topic.notes}\n`,
      topic.diagramSummary ? `## Architecture / Concept Flow\n${topic.diagramSummary}\n` : '',
      topic.codeExample ? `## Reference Code\n\`\`\`\n${topic.codeExample}\n\`\`\`\n` : '',
      topic.practicalExercise ? `## Practical Exercise\n${topic.practicalExercise}\n` : '',
    ].join('\n');

    const blob = new Blob([body], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = topic.pdfTitle.replace(/\.pdf$/i, '.md');
    a.click();
    URL.revokeObjectURL(url);
  };

  const submitTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await onCreateTopic({
      subjectSlug: activeSubject,
      title: newTopic.title,
      subtopics: newTopic.subtopics
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      notes: newTopic.notes,
      codeExample: newTopic.codeExample,
      diagramSummary: newTopic.diagramSummary,
      practicalExercise: newTopic.practicalExercise,
      externalUrl: newTopic.externalUrl,
    });
    if (ok) {
      setNewTopic({
        title: '',
        subtopics: '',
        notes: '',
        codeExample: '',
        diagramSummary: '',
        practicalExercise: '',
        externalUrl: '',
      });
      setAddTopicOpen(false);
    }
  };

  const submitResource = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await onCreateResource({
      title: newResource.title,
      description: newResource.description,
      resourceType: newResource.resourceType,
      section: 'Subjects',
      subjectSlug: activeSubject,
      topic: newResource.topic,
      subtopic: newResource.subtopic,
      tags: newResource.tags
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      url: newResource.url,
    });
    if (ok) {
      setNewResource({
        title: '',
        description: '',
        resourceType: 'PDF',
        topic: '',
        subtopic: '',
        tags: '',
        url: '',
      });
      setAddResourceOpen(false);
    }
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Subject Selector (Strictly ONLY Data Science & Cloud Computing) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
            Subjects
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Centralized academic management for Data Science and Cloud Computing.
          </p>
        </div>

        <div className="inline-flex items-center p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800">
          {data.subjects.map((sub) => (
            <button
              key={sub.slug}
              type="button"
              onClick={() => handleSubjectSwitch(sub.slug)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeSubject === sub.slug
                  ? 'bg-white dark:bg-[#1C1F26] text-zinc-950 dark:text-white shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
              }`}
            >
              {sub.name}
            </button>
          ))}
        </div>
      </div>

      {/* Subject Landing Banner */}
      {subject && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch rounded-3xl bg-white dark:bg-[#14161B] border border-zinc-200/80 dark:border-zinc-800/80 overflow-hidden">
          <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="text-xs font-mono text-[#0066CC] dark:text-[#6BB5FF] tabular-nums">
                {subject.code} · {subject.semester} · {subject.credits} Credits
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-950 dark:text-white mt-2">
                {subject.name}
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-300 mt-3 leading-relaxed max-w-2xl">
                {subject.description}
              </p>
            </div>

            <div className="mt-6 pt-5 border-t border-zinc-100 dark:border-zinc-800/80 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-6 text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                <span>
                  <strong className="text-zinc-900 dark:text-white">{modules.length}</strong> Course Modules
                </span>
                <span>
                  <strong className="text-zinc-900 dark:text-white">{totalPeriods}</strong> Total Periods
                </span>
                <span>
                  <strong className="text-zinc-900 dark:text-white">{topics.length}</strong> Topic Categories
                </span>
                {activeSubject === 'data-science' && (
                  <span>
                    <strong className="text-zinc-900 dark:text-white">{experiments.length}</strong> Lab Experiments
                  </span>
                )}
                <span>
                  <strong className="text-zinc-900 dark:text-white">{subjectViva.length}</strong> Viva Questions
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 min-h-[200px] bg-zinc-100 dark:bg-zinc-900">
            <img
              src={subject.coverImage}
              alt={`${subject.name} editorial artwork`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </section>
      )}

      {/* Subject Workspace Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-3">
        {(
          [
            { id: 'modules', label: `Course Modules (${modules.length})` },
            { id: 'topics', label: `Topics (${topics.length})` },
            ...(activeSubject === 'data-science'
              ? [{ id: 'lab', label: `Practical Laboratory (${experiments.length})` }]
              : []),
            { id: 'viva', label: `Viva Practice (${subjectViva.length})` },
            { id: 'resources', label: `Notes, PDFs & Datasets (${subjectResources.length})` },
          ] as { id: SubjectTab; label: string }[]
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
              tab === t.id
                ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/70'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Course Modules */}
      {tab === 'modules' && (
        <div className="space-y-4">
          {modules.map((mod) => {
            const isExpanded = expandedModuleId === null ? mod.moduleNumber === '01' : expandedModuleId === mod.id;

            return (
              <div
                key={mod.id}
                className="rounded-2xl bg-white dark:bg-[#14161B] border border-zinc-200/80 dark:border-zinc-800/80 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setExpandedModuleId(isExpanded ? -1 : mod.id)}
                  className="w-full text-left p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 hover:bg-zinc-50/70 dark:hover:bg-zinc-900/40 transition-colors cursor-pointer"
                >
                  <div>
                    <div className="text-xs font-mono text-[#0066CC] dark:text-[#6BB5FF] tabular-nums">
                      Module {mod.moduleNumber} · {mod.periods} Periods · {mod.lessonsCount} Lessons
                    </div>
                    <h3 className="font-display text-lg font-semibold text-zinc-950 dark:text-white mt-1">
                      {mod.title}
                    </h3>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1 max-w-3xl">
                      {mod.summary}
                    </p>
                  </div>

                  <div className="flex items-center shrink-0">
                    <span className="text-xs font-medium text-[#0066CC] dark:text-[#6BB5FF]">
                      {isExpanded ? 'Hide Lessons' : 'Inspect Lessons'}
                    </span>
                  </div>
                </button>

                {isExpanded && (
                  <div className="border-t border-zinc-100 dark:border-zinc-800/80 divide-y divide-zinc-100 dark:divide-zinc-800/80">
                    {mod.lessonsJson.map((lesson, idx) => (
                      <div key={lesson.id} className="p-5 sm:px-6">
                        <div className="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                          Lesson 0{idx + 1} · {lesson.duration}
                        </div>
                        <h4 className="text-sm font-semibold text-zinc-950 dark:text-white mt-0.5">
                          {lesson.title}
                        </h4>
                        <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1 leading-relaxed">
                          {lesson.summary}
                        </p>
                        <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-2">
                          Key topics: {lesson.keyPoints.join(' · ')}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: Topics (16 DS Topics / 20 Cloud Topics + Dynamic Creation) */}
      {tab === 'topics' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[240px] max-w-md">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={topicSearch}
                onChange={(e) => setTopicSearch(e.target.value)}
                placeholder={`Filter ${subject?.name} topics & subtopics...`}
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-[#14161B] text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-[#0066CC]"
              />
            </div>

            <button
              type="button"
              onClick={() => setAddTopicOpen(true)}
              className="px-4 py-2 rounded-xl bg-[#0066CC] hover:bg-[#0055B3] text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Add Topic</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Topic Directory */}
            <aside className="lg:col-span-4 rounded-2xl bg-white dark:bg-[#14161B] border border-zinc-200/80 dark:border-zinc-800/80 max-h-[700px] overflow-y-auto divide-y divide-zinc-100 dark:divide-zinc-800/80">
              {filteredTopics.map((topic) => {
                const isSelected = activeTopic?.id === topic.id;
                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => setSelectedTopicId(topic.id)}
                    className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#0066CC]/8 dark:bg-[#3B9EFF]/15'
                        : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/40'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-mono text-zinc-500 dark:text-zinc-400 tabular-nums">
                        Topic {String(topic.topicOrder).padStart(2, '0')}
                      </div>
                      <div
                        className={`text-sm font-medium mt-0.5 ${
                          isSelected
                            ? 'text-[#0066CC] dark:text-[#6BB5FF]'
                            : 'text-zinc-900 dark:text-zinc-100'
                        }`}
                      >
                        {topic.title}
                      </div>
                      <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 line-clamp-1">
                        {topic.subtopicsJson.length} subtopics
                      </div>
                    </div>
                  </button>
                );
              })}
            </aside>

            {/* Selected Topic Reader */}
            <div className="lg:col-span-8 rounded-2xl bg-white dark:bg-[#14161B] border border-zinc-200/80 dark:border-zinc-800/80 p-6 sm:p-7 space-y-6">
              {!activeTopic ? (
                <div className="py-12 text-center text-sm text-zinc-500">
                  No topics match your search filter.
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-zinc-100 dark:border-zinc-800/80">
                    <div>
                      <div className="text-xs font-mono text-[#0066CC] dark:text-[#6BB5FF] tabular-nums">
                        Topic {String(activeTopic.topicOrder).padStart(2, '0')} · {subject?.name}
                      </div>
                      <h3 className="font-display text-2xl font-semibold text-zinc-950 dark:text-white mt-1">
                        {activeTopic.title}
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleDownloadTopicSheet(activeTopic)}
                        className="px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-800 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <Download className="w-4 h-4" />
                        <span>Download Notes</span>
                      </button>
                    </div>
                  </div>

                  {/* Subtopics Checklist */}
                  <div>
                    <h4 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                      Curriculum Subtopics
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2.5">
                      {activeTopic.subtopicsJson.map((sub, i) => (
                        <div
                          key={i}
                          className="text-sm text-zinc-800 dark:text-zinc-200 py-1.5 border-b border-zinc-100 dark:border-zinc-800/70"
                        >
                          <span className="font-mono text-xs text-zinc-400 mr-2 tabular-nums">
                            {String(i + 1).padStart(2, '0')}.
                          </span>
                          {sub}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Core Notes */}
                  <div>
                    <h4 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                      Concept Notes & Explanation
                    </h4>
                    <p className="text-sm text-zinc-700 dark:text-zinc-300 mt-2 leading-relaxed">
                      {activeTopic.notes}
                    </p>
                  </div>

                  {/* Diagram Flow */}
                  {activeTopic.diagramSummary && (
                    <div className="rounded-xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800 p-4">
                      <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                        Architecture & Execution Flow
                      </div>
                      <div className="font-mono text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 mt-1.5 leading-relaxed">
                        {activeTopic.diagramSummary}
                      </div>
                    </div>
                  )}

                  {/* Code Example */}
                  {activeTopic.codeExample && (
                    <div className="rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800">
                      <div className="px-4 py-2 bg-zinc-900 text-zinc-300 flex items-center justify-between text-xs font-mono">
                        <span>Reference Implementation</span>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(activeTopic.codeExample);
                              setCopiedTopicCode(true);
                              setTimeout(() => setCopiedTopicCode(false), 1600);
                            } catch {
                              // ignore clipboard errors
                            }
                          }}
                          className="px-2 py-1 rounded bg-zinc-800 hover:bg-zinc-700 flex items-center gap-1 cursor-pointer"
                        >
                          {copiedTopicCode ? (
                            <Check className="w-3 h-3 text-emerald-400" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          <span>{copiedTopicCode ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                      <pre className="p-4 bg-[#0D1017] text-zinc-100 text-xs sm:text-[13px] overflow-x-auto font-mono leading-relaxed">
                        <code>{activeTopic.codeExample}</code>
                      </pre>
                    </div>
                  )}

                  {/* Practical Exercise & Reference Links */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-zinc-100 dark:border-zinc-800/80 text-sm">
                    {activeTopic.practicalExercise && (
                      <div>
                        <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                          Practical Exercise
                        </div>
                        <p className="text-zinc-700 dark:text-zinc-300 mt-1 leading-relaxed">
                          {activeTopic.practicalExercise}
                        </p>
                      </div>
                    )}
                    <div className="flex flex-col justify-between">
                      <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                        Reference Documentation & PDF Sheet
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-4 text-xs font-medium">
                        {activeTopic.externalUrl && (
                          <a
                            href={activeTopic.externalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#0066CC] dark:text-[#6BB5FF] hover:underline flex items-center gap-1"
                          >
                            <span>Official Documentation</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDownloadTopicSheet(activeTopic)}
                          className="text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white underline cursor-pointer"
                        >
                          {activeTopic.pdfTitle}
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Practical Laboratory (Data Science) */}
      {tab === 'lab' && activeSubject === 'data-science' && (
        <PracticalLabView experiments={experiments} />
      )}

      {/* TAB 4: Viva Practice */}
      {tab === 'viva' && (
        <VivaPracticeView
          questions={subjectViva}
          subjectName={subject?.name || 'Data Science'}
        />
      )}

      {/* TAB 5: Centralized Notes, PDFs, Datasets & Tools */}
      {tab === 'resources' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {['All', 'PDF', 'Notes', 'Dataset', 'Tool', 'GitHub', 'Source Code', 'Document'].map(
                (type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setResourceTypeFilter(type)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      resourceTypeFilter === type
                        ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                        : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
                    }`}
                  >
                    {type}
                  </button>
                )
              )}
            </div>

            <button
              type="button"
              onClick={() => setAddResourceOpen(true)}
              className="px-4 py-2 rounded-xl bg-[#0066CC] hover:bg-[#0055B3] text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Add Resource</span>
            </button>
          </div>

          {subjectResources.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-[#14161B] border border-zinc-200/80 dark:border-zinc-800/80 p-12 text-center text-sm text-zinc-500">
              No resources match this type yet. Click Add Resource to contribute notes, PDFs, or datasets.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {subjectResources.map((res) => (
                <div
                  key={res.id}
                  className="rounded-2xl bg-white dark:bg-[#14161B] border border-zinc-200/80 dark:border-zinc-800/80 p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                      <span>
                        {res.resourceType} · {res.topic || subject?.name}
                      </span>
                      <span className="tabular-nums">{res.viewCount} views</span>
                    </div>
                    <h4 className="font-display text-base font-semibold text-zinc-950 dark:text-white mt-1.5">
                      {res.title}
                    </h4>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1.5 leading-relaxed">
                      {res.description}
                    </p>
                    <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-3">
                      By {res.author} · {res.tagsJson.join(' · ')}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onOpenResource(res)}
                      className="text-xs font-semibold text-[#0066CC] dark:text-[#6BB5FF] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <span>Open Resource</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteResource(res.id)}
                      aria-label={`Delete ${res.title}`}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Add New Topic Modal */}
      {addTopicOpen && (
        <div
          className="fixed inset-0 z-50 bg-zinc-950/55 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setAddTopicOpen(false)}
        >
          <form
            onSubmit={submitTopic}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#14161B] border border-zinc-200 dark:border-zinc-800 p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
                Add New {subject?.name} Topic
              </h3>
              <button
                type="button"
                onClick={() => setAddTopicOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
              Topic Title
              <input
                type="text"
                required
                value={newTopic.title}
                onChange={(e) => setNewTopic({ ...newTopic, title: e.target.value })}
                placeholder="e.g., Terraform Infrastructure as Code"
                className="mt-1 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
              />
            </label>

            <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
              Subtopics (comma-separated)
              <input
                type="text"
                required
                value={newTopic.subtopics}
                onChange={(e) => setNewTopic({ ...newTopic, subtopics: e.target.value })}
                placeholder="Providers, State Files, Modules, Drift Detection"
                className="mt-1 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
              />
            </label>

            <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
              Study Notes & Explanation
              <textarea
                rows={3}
                required
                value={newTopic.notes}
                onChange={(e) => setNewTopic({ ...newTopic, notes: e.target.value })}
                className="mt-1 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
              />
            </label>

            <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
              Code Example (optional)
              <textarea
                rows={3}
                value={newTopic.codeExample}
                onChange={(e) => setNewTopic({ ...newTopic, codeExample: e.target.value })}
                className="mt-1 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-xs font-mono text-zinc-900 dark:text-white"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                Practical Exercise
                <input
                  type="text"
                  value={newTopic.practicalExercise}
                  onChange={(e) => setNewTopic({ ...newTopic, practicalExercise: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
                />
              </label>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                External Documentation URL
                <input
                  type="url"
                  value={newTopic.externalUrl}
                  onChange={(e) => setNewTopic({ ...newTopic, externalUrl: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
                />
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setAddTopicOpen(false)}
                className="px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 text-sm text-zinc-700 dark:text-zinc-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#0066CC] hover:bg-[#0055B3] text-white text-sm font-medium cursor-pointer"
              >
                Save Topic
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Resource Modal */}
      {addResourceOpen && (
        <div
          className="fixed inset-0 z-50 bg-zinc-950/55 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setAddResourceOpen(false)}
        >
          <form
            onSubmit={submitResource}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#14161B] border border-zinc-200 dark:border-zinc-800 p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
                Add Library Resource ({subject?.name})
              </h3>
              <button
                type="button"
                onClick={() => setAddResourceOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
              Resource Title
              <input
                type="text"
                required
                value={newResource.title}
                onChange={(e) => setNewResource({ ...newResource, title: e.target.value })}
                className="mt-1 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                Resource Type
                <select
                  value={newResource.resourceType}
                  onChange={(e) => setNewResource({ ...newResource, resourceType: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
                >
                  <option value="PDF">PDF</option>
                  <option value="Notes">Notes</option>
                  <option value="Dataset">Dataset</option>
                  <option value="Tool">Tool</option>
                  <option value="GitHub">GitHub</option>
                  <option value="Source Code">Source Code</option>
                  <option value="Document">Document</option>
                  <option value="External URL">External URL</option>
                </select>
              </label>

              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                Topic Category
                <input
                  type="text"
                  value={newResource.topic}
                  onChange={(e) => setNewResource({ ...newResource, topic: e.target.value })}
                  placeholder="e.g., Pandas or AWS S3"
                  className="mt-1 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
                />
              </label>
            </div>

            <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
              Description
              <textarea
                rows={2}
                required
                value={newResource.description}
                onChange={(e) => setNewResource({ ...newResource, description: e.target.value })}
                className="mt-1 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
              />
            </label>

            <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
              Reference / Download URL
              <input
                type="url"
                required
                value={newResource.url}
                onChange={(e) => setNewResource({ ...newResource, url: e.target.value })}
                placeholder="https://..."
                className="mt-1 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
              />
            </label>

            <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
              Tags (comma-separated)
              <input
                type="text"
                value={newResource.tags}
                onChange={(e) => setNewResource({ ...newResource, tags: e.target.value })}
                placeholder="Notes, Exam Prep, Lab"
                className="mt-1 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
              />
            </label>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setAddResourceOpen(false)}
                className="px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 text-sm text-zinc-700 dark:text-zinc-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#0066CC] hover:bg-[#0055B3] text-white text-sm font-medium cursor-pointer"
              >
                Add Resource
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
