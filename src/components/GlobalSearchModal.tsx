import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import type { LibraryBootstrapData, NavSection, SubjectSlug } from '../types.ts';

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
  data: LibraryBootstrapData;
  onSelectResult: (section: NavSection, subject?: SubjectSlug, queryHint?: string) => void;
}

interface SearchHit {
  id: string;
  title: string;
  subtitle: string;
  section: NavSection;
  sectionLabel: string;
  subjectSlug?: SubjectSlug;
  resourceType: string;
  tags: string[];
}

export function GlobalSearchModal({
  open,
  onClose,
  data,
  onSelectResult,
}: GlobalSearchModalProps) {
  const [query, setQuery] = useState('');
  const [sectionFilter, setSectionFilter] = useState<string>('All');
  const [subjectFilter, setSubjectFilter] = useState<string>('All');
  const [typeFilter, setTypeFilter] = useState<string>('All');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  const allHits = useMemo<SearchHit[]>(() => {
    const items: SearchHit[] = [];

    data.subjects.forEach((s) =>
      items.push({
        id: `sub-${s.id}`,
        title: s.name,
        subtitle: `${s.code} · ${s.description}`,
        section: 'subjects',
        sectionLabel: 'Subjects',
        subjectSlug: s.slug,
        resourceType: 'Subject',
        tags: [s.name, s.code],
      })
    );

    data.courseModules.forEach((m) =>
      items.push({
        id: `mod-${m.id}`,
        title: `Module ${m.moduleNumber} — ${m.title}`,
        subtitle: `${m.periods} periods · ${m.lessonsCount} lessons · ${m.summary}`,
        section: 'subjects',
        sectionLabel: 'Subjects',
        subjectSlug: m.subjectSlug,
        resourceType: 'Module',
        tags: [m.subjectSlug, 'Module'],
      })
    );

    data.subjectTopics.forEach((t) =>
      items.push({
        id: `topic-${t.id}`,
        title: t.title,
        subtitle: t.subtopicsJson.join(' · '),
        section: 'subjects',
        sectionLabel: 'Subjects',
        subjectSlug: t.subjectSlug,
        resourceType: 'Topic',
        tags: t.subtopicsJson,
      })
    );

    data.labExperiments.forEach((e) =>
      items.push({
        id: `exp-${e.id}`,
        title: `Experiment ${e.experimentNumber}: ${e.title}`,
        subtitle: e.aim,
        section: 'subjects',
        sectionLabel: 'Subjects',
        subjectSlug: e.subjectSlug,
        resourceType: 'Experiment',
        tags: ['Lab', 'Python', 'Practical'],
      })
    );

    data.vivaQuestions.forEach((v) =>
      items.push({
        id: `viva-${v.id}`,
        title: v.question,
        subtitle: `${v.category} · ${v.answer}`,
        section: 'subjects',
        sectionLabel: 'Subjects',
        subjectSlug: v.subjectSlug,
        resourceType: 'Viva',
        tags: [v.category, v.difficulty],
      })
    );

    data.resources.forEach((r) =>
      items.push({
        id: `res-${r.id}`,
        title: r.title,
        subtitle: `${r.topic || r.section} · ${r.description}`,
        section:
          r.section === 'Careers'
            ? 'careers'
            : r.section === 'Skill Learn'
              ? 'skill-learn'
              : 'subjects',
        sectionLabel: r.section,
        subjectSlug: (r.subjectSlug as SubjectSlug) || undefined,
        resourceType: r.resourceType,
        tags: r.tagsJson,
      })
    );

    data.hackathons.forEach((h) =>
      items.push({
        id: `hack-${h.id}`,
        title: h.name,
        subtitle: `${h.organizer} · ${h.status} · ${h.theme}`,
        section: 'hackathon',
        sectionLabel: 'Hackathon',
        resourceType: 'Hackathon',
        tags: [h.status, h.theme],
      })
    );

    data.projects.forEach((p) =>
      items.push({
        id: `proj-${p.id}`,
        title: p.title,
        subtitle: `${p.category} · ${p.technologiesJson.join(', ')}`,
        section: 'projects',
        sectionLabel: 'Projects',
        resourceType: 'Project',
        tags: p.technologiesJson,
      })
    );

    data.skillPaths.forEach((sk) =>
      items.push({
        id: `skill-${sk.id}`,
        title: sk.title,
        subtitle: `${sk.domain} · ${sk.level} · ${sk.summary}`,
        section: 'skill-learn',
        sectionLabel: 'Skill Learn',
        resourceType: 'Skill Path',
        tags: [sk.domain, sk.level, sk.provider],
      })
    );

    data.careerItems.forEach((c) =>
      items.push({
        id: `car-${c.id}`,
        title: `${c.title} (${c.organization})`,
        subtitle: `${c.itemType} · ${c.roleOrTopic} · ${c.location}`,
        section: 'careers',
        sectionLabel: 'Careers',
        resourceType: c.itemType,
        tags: [c.itemType, c.organization],
      })
    );

    return items;
  }, [data]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allHits
      .filter((hit) => {
        if (sectionFilter !== 'All' && hit.sectionLabel !== sectionFilter) return false;
        if (subjectFilter !== 'All' && hit.subjectSlug !== subjectFilter) return false;
        if (typeFilter !== 'All' && hit.resourceType !== typeFilter) return false;
        if (!q) return true;
        return (
          hit.title.toLowerCase().includes(q) ||
          hit.subtitle.toLowerCase().includes(q) ||
          hit.resourceType.toLowerCase().includes(q) ||
          hit.tags.some((t) => t.toLowerCase().includes(q))
        );
      })
      .slice(0, 30);
  }, [allHits, query, sectionFilter, subjectFilter, typeFilter]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-zinc-950/55 backdrop-blur-sm flex items-start justify-center p-4 sm:pt-16"
      role="dialog"
      aria-modal="true"
      aria-label="Global Library Search"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl rounded-2xl bg-white dark:bg-[#14161B] border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-5 py-4 border-b border-zinc-200 dark:border-zinc-800">
          <Search className="w-5 h-5 text-zinc-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search subjects, topics, labs, viva, PDFs, hackathons, projects, skills, or careers..."
            className="w-full bg-transparent text-sm sm:text-base text-zinc-950 dark:text-white placeholder:text-zinc-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="p-1.5 rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Filter Bar */}
        <div className="px-5 py-3 bg-zinc-50/70 dark:bg-zinc-900/50 border-b border-zinc-200/80 dark:border-zinc-800/80 flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="text-zinc-500 dark:text-zinc-400">Section:</span>
            <select
              value={sectionFilter}
              onChange={(e) => setSectionFilter(e.target.value)}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg px-2 py-1 text-zinc-800 dark:text-zinc-200"
            >
              <option value="All">All Sections</option>
              <option value="Subjects">Subjects</option>
              <option value="Hackathon">Hackathon</option>
              <option value="Projects">Projects</option>
              <option value="Skill Learn">Skill Learn</option>
              <option value="Careers">Careers</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-zinc-500 dark:text-zinc-400">Subject:</span>
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg px-2 py-1 text-zinc-800 dark:text-zinc-200"
            >
              <option value="All">All Subjects</option>
              <option value="data-science">Data Science</option>
              <option value="cloud-computing">Cloud Computing</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-zinc-500 dark:text-zinc-400">Type:</span>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg px-2 py-1 text-zinc-800 dark:text-zinc-200"
            >
              <option value="All">All Types</option>
              <option value="Topic">Topic</option>
              <option value="Module">Module</option>
              <option value="Experiment">Experiment</option>
              <option value="Viva">Viva</option>
              <option value="PDF">PDF</option>
              <option value="Dataset">Dataset</option>
              <option value="Project">Project</option>
              <option value="Hackathon">Hackathon</option>
              <option value="Skill Path">Skill Path</option>
              <option value="Internship">Internship</option>
              <option value="Job">Job</option>
            </select>
          </div>

          <span className="ml-auto text-zinc-500 dark:text-zinc-400 tabular-nums">
            {filtered.length} results
          </span>
        </div>

        {/* Results List */}
        <div className="max-h-[60vh] overflow-y-auto divide-y divide-zinc-100 dark:divide-zinc-800/80">
          {filtered.length === 0 ? (
            <div className="py-14 px-6 text-center">
              <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                No matching records found across the digital library.
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                Try broadening your section or resource type filters.
              </p>
            </div>
          ) : (
            filtered.map((hit) => (
              <button
                key={hit.id}
                type="button"
                onClick={() => {
                  onSelectResult(hit.section, hit.subjectSlug, hit.title);
                  onClose();
                }}
                className="w-full text-left px-5 py-3.5 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors flex items-start justify-between gap-4 cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-2">
                    <span className="font-medium text-[#0066CC] dark:text-[#6BB5FF]">
                      {hit.sectionLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{hit.resourceType}</span>
                    {hit.subjectSlug && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>
                          {hit.subjectSlug === 'data-science' ? 'Data Science' : 'Cloud Computing'}
                        </span>
                      </>
                    )}
                  </div>
                  <div className="text-sm font-medium text-zinc-950 dark:text-white mt-0.5 truncate">
                    {hit.title}
                  </div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 line-clamp-1">
                    {hit.subtitle}
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-zinc-400 shrink-0 mt-1" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
