import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  Download,
  Plus,
  X,
} from 'lucide-react';
import type { CareerItemRecord, StudentProfile } from '../types.ts';

type CareerTab =
  | 'Internship'
  | 'Job'
  | 'Company Prep'
  | 'Interview Prep'
  | 'Resume'
  | 'Coding Assessment'
  | 'Placement Notice';

const CAREER_TABS: { id: CareerTab; label: string }[] = [
  { id: 'Internship', label: 'Internships' },
  { id: 'Job', label: 'Jobs' },
  { id: 'Company Prep', label: 'Company-Wise Prep' },
  { id: 'Interview Prep', label: 'Interview Prep' },
  { id: 'Resume', label: 'Resume Management' },
  { id: 'Coding Assessment', label: 'Coding Assessments' },
  { id: 'Placement Notice', label: 'Placement Alerts' },
];

interface CareersSectionProps {
  items: CareerItemRecord[];
  studentProfile: StudentProfile | null;
  onToggleBookmark: (id: number) => Promise<void>;
  onCreateCareerItem: (payload: Record<string, unknown>) => Promise<boolean>;
}

export function CareersSection({
  items,
  studentProfile,
  onToggleBookmark,
  onCreateCareerItem,
}: CareersSectionProps) {
  const [activeTab, setActiveTab] = useState<CareerTab>('Internship');
  const [selectedCompanyId, setSelectedCompanyId] = useState<number | null>(null);
  const [addResumeOpen, setAddResumeOpen] = useState(false);

  const [resumeForm, setResumeForm] = useState({
    title: '',
    version: 'v2.5',
    roleOrTopic: 'Data Science & ML Track',
    templateType: 'Single-Column ATS LaTeX',
    summary: '',
    link: '',
    requiredSkills: 'Python, Pandas, SQL, Machine Learning, React, AWS',
  });

  const tabItems = useMemo(
    () => items.filter((item) => item.itemType === activeTab),
    [items, activeTab]
  );

  const selectedCompany = useMemo(() => {
    if (activeTab !== 'Company Prep') return null;
    return tabItems.find((c) => c.id === selectedCompanyId) || tabItems[0] || null;
  }, [activeTab, tabItems, selectedCompanyId]);

  const handleDownloadResume = (item: CareerItemRecord) => {
    const content = [
      `# ${studentProfile?.name || 'P Yaswanth'}`,
      `${studentProfile?.branch || 'Data Science'} · ${studentProfile?.university || 'Mohan Babu University'} (${studentProfile?.semester || '5th Semester'})`,
      `Roll No: ${studentProfile?.rollNumber || '24102A030093'} | Email: ${studentProfile?.email || ''}`,
      `LinkedIn: ${studentProfile?.linkedinUrl || ''} | GitHub: ${studentProfile?.githubUrl || ''}\n`,
      `## Resume Version\n${item.title} (${item.detailsJson.version || 'Current'})\n`,
      `## Profile Summary\n${item.detailsJson.summary || studentProfile?.bio || ''}\n`,
      `## Core Technical Skills\n${(item.detailsJson.requiredSkills || []).join(' · ')}\n`,
      `## Featured Projects\n- Sirius – A Space Settlement in Space\n- DataScience Digital Library (Mohan Babu University)\n- Flavourful Feast – Food Delivery App\n- MelodyX`,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${item.title.replace(/[^a-z0-9]+/gi, '_')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveResume = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await onCreateCareerItem({
      itemType: 'Resume',
      title: resumeForm.title,
      organization: 'Personal Resume Vault',
      roleOrTopic: resumeForm.roleOrTopic,
      eligibility: 'ATS Verified · Single Page',
      compensation: 'PDF / Markdown Export',
      location: 'Mohan Babu University · DS2',
      deadline: 'Updated Today',
      link: resumeForm.link,
      summary: resumeForm.summary,
      version: resumeForm.version,
      templateType: resumeForm.templateType,
      requiredSkills: resumeForm.requiredSkills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    });
    if (ok) {
      setAddResumeOpen(false);
      setResumeForm({
        title: '',
        version: 'v2.5',
        roleOrTopic: 'Data Science & ML Track',
        templateType: 'Single-Column ATS LaTeX',
        summary: '',
        link: '',
        requiredSkills: 'Python, Pandas, SQL, Machine Learning, React, AWS',
      });
    }
  };

  return (
    <div className="space-y-8 pb-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
            Careers & Placement Preparation
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Internships, graduate roles, company-specific interview dossiers, technical & HR prep, resume versions, and coding platforms.
          </p>
        </div>

        {activeTab === 'Resume' && (
          <button
            type="button"
            onClick={() => setAddResumeOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-[#0066CC] hover:bg-[#0055B3] text-white text-sm font-medium flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Add Resume Version</span>
          </button>
        )}
      </div>

      {/* Career Subsection Navigation */}
      <div className="flex flex-wrap items-center gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-3">
        {CAREER_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === t.id
                ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/70'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Special Rich Layout for Company-Wise Placement Preparation */}
      {activeTab === 'Company Prep' && selectedCompany ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <aside className="lg:col-span-3 rounded-2xl bg-white dark:bg-[#14161B] border border-zinc-200/80 dark:border-zinc-800/80 divide-y divide-zinc-100 dark:divide-zinc-800/80 overflow-hidden">
            {tabItems.map((comp) => (
              <button
                key={comp.id}
                type="button"
                onClick={() => setSelectedCompanyId(comp.id)}
                className={`w-full text-left px-4 py-4 transition-colors cursor-pointer ${
                  comp.id === selectedCompany.id
                    ? 'bg-[#0066CC]/8 dark:bg-[#3B9EFF]/15'
                    : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/40'
                }`}
              >
                <div
                  className={`font-display text-sm font-semibold ${
                    comp.id === selectedCompany.id
                      ? 'text-[#0066CC] dark:text-[#6BB5FF]'
                      : 'text-zinc-950 dark:text-white'
                  }`}
                >
                  {comp.title}
                </div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  {comp.compensation}
                </div>
              </button>
            ))}
          </aside>

          <article className="lg:col-span-9 rounded-2xl bg-white dark:bg-[#14161B] border border-zinc-200/80 dark:border-zinc-800/80 p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-zinc-100 dark:border-zinc-800">
              <div>
                <div className="text-xs text-[#0066CC] dark:text-[#6BB5FF] font-medium">
                  Company Placement Dossier · {selectedCompany.location}
                </div>
                <h2 className="font-display text-2xl font-bold text-zinc-950 dark:text-white mt-1">
                  {selectedCompany.title}
                </h2>
                <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                  {selectedCompany.roleOrTopic} · {selectedCompany.compensation} · {selectedCompany.eligibility}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onToggleBookmark(selectedCompany.id)}
                className={`px-3 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-1.5 cursor-pointer ${
                  selectedCompany.bookmarked
                    ? 'border-amber-300 dark:border-amber-700 text-amber-600 dark:text-amber-400 bg-amber-50/70 dark:bg-amber-950/30'
                    : 'border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300'
                }`}
              >
                <Bookmark
                  className="w-3.5 h-3.5"
                  fill={selectedCompany.bookmarked ? 'currentColor' : 'none'}
                />
                <span>{selectedCompany.bookmarked ? 'Bookmarked' : 'Bookmark'}</span>
              </button>
            </div>

            <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
              {selectedCompany.detailsJson.summary}
            </p>

            {selectedCompany.detailsJson.rounds && (
              <div>
                <h3 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                  Recruitment Process & Rounds
                </h3>
                <ol className="mt-2 space-y-2 text-sm text-zinc-800 dark:text-zinc-200">
                  {selectedCompany.detailsJson.rounds.map((r, i) => (
                    <li
                      key={i}
                      className="px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200/70 dark:border-zinc-800"
                    >
                      {r}
                    </li>
                  ))}
                </ol>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-3 border-t border-zinc-100 dark:border-zinc-800">
              {selectedCompany.detailsJson.aptitudeQuestions && (
                <div>
                  <h3 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                    Aptitude & Reasoning Prompts
                  </h3>
                  <ul className="mt-2 space-y-2 text-sm text-zinc-700 dark:text-zinc-300 list-disc pl-4">
                    {selectedCompany.detailsJson.aptitudeQuestions.map((q, i) => (
                      <li key={i}>{q}</li>
                    ))}
                  </ul>
                </div>
              )}

              {selectedCompany.detailsJson.technicalQuestions && (
                <div>
                  <h3 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                    Technical Interview Questions
                  </h3>
                  <ul className="mt-2 space-y-2 text-sm text-zinc-700 dark:text-zinc-300 list-disc pl-4">
                    {selectedCompany.detailsJson.technicalQuestions.map((q, i) => (
                      <li key={i}>{q}</li>
                    ))}
                  </ul>
                </div>
              )}

              {selectedCompany.detailsJson.codingQuestions && (
                <div>
                  <h3 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                    Coding Assessment Problems
                  </h3>
                  <ul className="mt-2 space-y-2 text-sm text-zinc-700 dark:text-zinc-300 list-disc pl-4">
                    {selectedCompany.detailsJson.codingQuestions.map((q, i) => (
                      <li key={i}>{q}</li>
                    ))}
                  </ul>
                </div>
              )}

              {selectedCompany.detailsJson.hrQuestions && (
                <div>
                  <h3 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                    HR & Behavioral Questions
                  </h3>
                  <ul className="mt-2 space-y-2 text-sm text-zinc-700 dark:text-zinc-300 list-disc pl-4">
                    {selectedCompany.detailsJson.hrQuestions.map((q, i) => (
                      <li key={i}>{q}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {selectedCompany.detailsJson.interviewExperiences && (
              <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800">
                <h3 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                  Campus Interview Experiences
                </h3>
                {selectedCompany.detailsJson.interviewExperiences.map((exp, i) => (
                  <p
                    key={i}
                    className="mt-2 text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed"
                  >
                    {exp}
                  </p>
                ))}
              </div>
            )}
          </article>
        </div>
      ) : (
        /* Grid Layout for Internships, Jobs, Interview Prep, Resume Vault, Coding Assessments & Notices */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {tabItems.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl bg-white dark:bg-[#14161B] border border-zinc-200/80 dark:border-zinc-800/80 p-6 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">
                    <span className="font-semibold text-[#0066CC] dark:text-[#6BB5FF]">
                      {item.organization}
                    </span>
                    <span aria-hidden="true"> · </span>
                    <span>{item.roleOrTopic}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleBookmark(item.id)}
                    aria-label="Bookmark career item"
                    className={`p-1.5 rounded-lg cursor-pointer ${
                      item.bookmarked
                        ? 'text-amber-500 bg-amber-50 dark:bg-amber-950/30'
                        : 'text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                    }`}
                  >
                    <Bookmark
                      className="w-4 h-4"
                      fill={item.bookmarked ? 'currentColor' : 'none'}
                    />
                  </button>
                </div>

                <h2 className="font-display text-lg font-semibold text-zinc-950 dark:text-white mt-1.5">
                  {item.title}
                </h2>

                {item.detailsJson.summary && (
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2 leading-relaxed">
                    {item.detailsJson.summary}
                  </p>
                )}

                {item.detailsJson.technicalQuestions && (
                  <ul className="mt-3 space-y-1.5 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 list-disc pl-4">
                    {item.detailsJson.technicalQuestions.map((q, i) => (
                      <li key={i}>{q}</li>
                    ))}
                  </ul>
                )}

                <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800/80 text-xs">
                  <div>
                    <div className="text-zinc-500 dark:text-zinc-400">Compensation / Metric</div>
                    <div className="font-medium text-zinc-900 dark:text-zinc-100 tabular-nums mt-0.5">
                      {item.compensation || '—'}
                    </div>
                  </div>
                  <div>
                    <div className="text-zinc-500 dark:text-zinc-400">Deadline / Schedule</div>
                    <div className="font-mono font-medium text-zinc-900 dark:text-zinc-100 tabular-nums mt-0.5">
                      {item.deadline || 'Rolling'}
                    </div>
                  </div>
                  <div className="col-span-2">
                    <div className="text-zinc-500 dark:text-zinc-400">Eligibility & Location</div>
                    <div className="font-medium text-zinc-900 dark:text-zinc-100 mt-0.5">
                      {item.eligibility} · {item.location}
                    </div>
                  </div>
                </div>

                {item.detailsJson.requiredSkills && item.detailsJson.requiredSkills.length > 0 && (
                  <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-3">
                    Key Skills: {item.detailsJson.requiredSkills.join(' · ')}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between gap-3">
                {activeTab === 'Resume' ? (
                  <button
                    type="button"
                    onClick={() => handleDownloadResume(item)}
                    className="text-xs font-semibold text-[#0066CC] dark:text-[#6BB5FF] hover:underline flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Resume Sheet</span>
                  </button>
                ) : (
                  <span className="text-xs text-zinc-500 dark:text-zinc-400">
                    {item.detailsJson.platform || item.itemType}
                  </span>
                )}

                {item.link && (
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-[#0066CC] dark:text-[#6BB5FF] hover:underline flex items-center gap-1"
                  >
                    <span>
                      {activeTab === 'Internship' || activeTab === 'Job'
                        ? 'Apply Portal'
                        : 'Open Resource'}
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Add Resume Version Modal */}
      {addResumeOpen && (
        <div
          className="fixed inset-0 z-50 bg-zinc-950/55 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setAddResumeOpen(false)}
        >
          <form
            onSubmit={handleSaveResume}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#14161B] border border-zinc-200 dark:border-zinc-800 p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
                Add Resume Version
              </h3>
              <button
                type="button"
                onClick={() => setAddResumeOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
              Resume Title
              <input
                type="text"
                required
                value={resumeForm.title}
                onChange={(e) => setResumeForm({ ...resumeForm, title: e.target.value })}
                placeholder="P Yaswanth — ML Internship Resume (v2.5)"
                className="mt-1 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                Version Tag
                <input
                  type="text"
                  required
                  value={resumeForm.version}
                  onChange={(e) => setResumeForm({ ...resumeForm, version: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm font-mono text-zinc-900 dark:text-white"
                />
              </label>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                Target Role
                <input
                  type="text"
                  value={resumeForm.roleOrTopic}
                  onChange={(e) => setResumeForm({ ...resumeForm, roleOrTopic: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
                />
              </label>
            </div>

            <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
              Summary & Key Highlights
              <textarea
                rows={3}
                required
                value={resumeForm.summary}
                onChange={(e) => setResumeForm({ ...resumeForm, summary: e.target.value })}
                className="mt-1 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
              />
            </label>

            <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
              Highlighted Skills (comma-separated)
              <input
                type="text"
                value={resumeForm.requiredSkills}
                onChange={(e) => setResumeForm({ ...resumeForm, requiredSkills: e.target.value })}
                className="mt-1 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
              />
            </label>

            <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
              Cloud Storage / Portfolio Resume Link (optional)
              <input
                type="url"
                value={resumeForm.link}
                onChange={(e) => setResumeForm({ ...resumeForm, link: e.target.value })}
                placeholder="https://..."
                className="mt-1 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
              />
            </label>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setAddResumeOpen(false)}
                className="px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 text-sm text-zinc-700 dark:text-zinc-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#0066CC] hover:bg-[#0055B3] text-white text-sm font-medium cursor-pointer"
              >
                Save Version
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
