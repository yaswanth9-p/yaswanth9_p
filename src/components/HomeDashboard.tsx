import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calendar,
  ExternalLink,
  FolderGit2,
  Trophy,
} from 'lucide-react';
import type { LibraryBootstrapData, NavSection, ResourceRecord, SubjectSlug } from '../types.ts';
import { MbuLogoMark } from './Navbar.tsx';

interface HomeDashboardProps {
  data: LibraryBootstrapData;
  onNavigate: (section: NavSection, subject?: SubjectSlug) => void;
  onOpenProfile: () => void;
  onOpenFacultyPortfolio: () => void;
  onOpenResource: (resource: ResourceRecord) => void;
}

export function HomeDashboard({
  data,
  onNavigate,
  onOpenProfile,
  onOpenFacultyPortfolio,
  onOpenResource,
}: HomeDashboardProps) {
  const stats = useMemo(
    () => ({
      totalSubjects: data.subjects.length,
      totalResources: data.resources.length,
      totalProjects: data.projects.length,
      totalExperiments: data.labExperiments.length,
    }),
    [data]
  );

  const recentlyViewed = useMemo(() => {
    return [...data.resources]
      .filter((r) => r.lastViewedAt)
      .sort(
        (a, b) =>
          new Date(b.lastViewedAt || 0).getTime() - new Date(a.lastViewedAt || 0).getTime()
      )
      .slice(0, 4);
  }, [data.resources]);

  const recentlyAdded = useMemo(() => {
    return [...data.resources]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 4);
  }, [data.resources]);

  const upcomingHackathons = useMemo(() => {
    return data.hackathons.filter((h) => h.status === 'Upcoming' || h.status === 'Ongoing');
  }, [data.hackathons]);

  const deadlines = useMemo(() => {
    const hackDeadlines = data.hackathons
      .filter((h) => h.status !== 'Completed')
      .map((h) => ({
        id: `h-${h.id}`,
        title: h.name,
        category: 'Hackathon Registration',
        date: h.registrationDeadline,
        section: 'hackathon' as NavSection,
      }));
    const careerDeadlines = data.careerItems
      .filter((c) => /^\d{4}-\d{2}-\d{2}$/.test(c.deadline))
      .map((c) => ({
        id: `c-${c.id}`,
        title: `${c.title} · ${c.organization}`,
        category: c.itemType,
        date: c.deadline,
        section: 'careers' as NavSection,
      }));
    return [...hackDeadlines, ...careerDeadlines]
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, 5);
  }, [data.hackathons, data.careerItems]);

  const featuredProjects = useMemo(() => {
    return data.projects.filter((p) => p.featured).slice(0, 4);
  }, [data.projects]);

  const recentlyUpdatedProjects = useMemo(() => {
    return [...data.projects]
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .slice(0, 3);
  }, [data.projects]);

  const [progressSubject, setProgressSubject] = useState<SubjectSlug>('data-science');

  const activeProgressModules = useMemo(
    () =>
      data.courseModules
        .filter((m) => m.subjectSlug === progressSubject)
        .sort((a, b) => a.moduleNumber.localeCompare(b.moduleNumber)),
    [data.courseModules, progressSubject]
  );

  const student = data.studentProfile;
  const faculty = data.facultyProfiles[0];

  return (
    <div className="space-y-12 pb-16">
      {/* A. Hero & Institutional Branding (Full Width with Seamless Masked Background Artwork) */}
      <section className="group relative w-full overflow-hidden rounded-3xl bg-white dark:bg-[#14161B] border border-zinc-200/80 dark:border-zinc-800/80 p-7 sm:p-10 lg:p-12">
        {/* Seamless Alpha-Masked Artwork Layer on the Right */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-full lg:w-[58%] overflow-hidden hero-art-mask"
        >
          <img
            src="/assets/aistudio/WhatsApp_Image_2026-11-15_at_22.07.28_07f6661d.jpeg"
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-[42%_50%] opacity-20 sm:opacity-30 lg:opacity-90 dark:opacity-25 lg:dark:opacity-80 transition-transform duration-700 ease-out group-hover:scale-[1.025]"
          />
          {/* Gentle surface-matched top/bottom softness so edges sit naturally inside the card */}
          <div className="absolute inset-0 bg-gradient-to-t from-white/45 via-transparent to-white/15 dark:from-[#14161B]/55 dark:via-transparent dark:to-[#14161B]/20" />
        </div>

        {/* Mobile/Tablet readability veil */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-white/65 dark:bg-[#14161B]/65 lg:hidden"
        />

        <div className="relative z-10 flex flex-col justify-between">
          <div className="max-w-lg">
            <div className="flex items-center gap-4">
              <MbuLogoMark className="h-16 w-16 sm:h-20 sm:w-20" padding="p-1.5" />
              <div>
                <div className="font-display text-base sm:text-lg font-semibold text-zinc-950 dark:text-white">
                  Mohan Babu University
                </div>
                <div className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
                  School of Computing · Tirupati
                </div>
              </div>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl lg:text-[50px] font-bold tracking-tight text-zinc-950 dark:text-white mt-7 leading-[1.1]">
              MBU Digital Library
            </h1>
            <p className="text-lg sm:text-xl text-zinc-800 dark:text-zinc-200 font-medium mt-3">
              Explore data. Discover patterns. Build possibilities.
            </p>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300 mt-2.5 leading-relaxed">
              Learning today. Innovating tomorrow. A centralized academic repository, practical laboratory workspace, hackathon tracker, project portfolio, and career preparation hub.
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-zinc-200/70 dark:border-zinc-800/80 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('subjects', 'data-science')}
                className="px-5 py-2.5 rounded-xl bg-[#0066CC] hover:bg-[#0055B3] text-white text-sm font-medium transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap shadow-xs"
              >
                <span>Open Data Science</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('subjects', 'cloud-computing')}
                className="px-5 py-2.5 rounded-xl bg-white/90 dark:bg-[#14161B]/90 backdrop-blur-md border border-zinc-200 dark:border-zinc-700 hover:bg-white dark:hover:bg-zinc-800 text-zinc-900 dark:text-zinc-100 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                Explore Cloud Computing
              </button>
              <button
                type="button"
                onClick={() => onNavigate('skill-learn')}
                className="px-5 py-2.5 rounded-xl bg-white/90 dark:bg-[#14161B]/90 backdrop-blur-md border border-zinc-200 dark:border-zinc-700 hover:bg-white dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                Skill Roadmaps
              </button>
            </div>
            <p className="text-xs font-medium text-zinc-700 dark:text-zinc-200 bg-white/85 dark:bg-[#14161B]/85 backdrop-blur-md px-3 py-1.5 rounded-lg border border-zinc-200/70 dark:border-zinc-700/70">
              Sree Sainath Nagar, Tirupati – 517102, Andhra Pradesh
            </p>
          </div>
        </div>
      </section>

      {/* Dynamic Database Metrics Strip (Full Width Row Below Hero) */}
      <section aria-label="Dynamic academic summary">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {[
            {
              label: 'Total Subjects',
              value: String(stats.totalSubjects),
              detail: 'Data Science & Cloud',
              onClick: () => onNavigate('subjects', 'data-science'),
            },
            {
              label: 'Total Resources',
              value: String(stats.totalResources),
              detail: 'PDFs, datasets & tools',
              onClick: () => onNavigate('subjects', 'data-science'),
            },
            {
              label: 'Total Projects',
              value: String(stats.totalProjects),
              detail: 'Portfolio repositories',
              onClick: () => onNavigate('projects'),
            },
            {
              label: 'Lab Experiments',
              value: String(stats.totalExperiments),
              detail: 'Python practicals',
              onClick: () => onNavigate('subjects', 'data-science'),
            },
            {
              label: 'Active Hackathons',
              value: String(upcomingHackathons.length),
              detail: 'Upcoming & ongoing',
              onClick: () => onNavigate('hackathon'),
            },
          ].map((metric) => (
            <button
              key={metric.label}
              type="button"
              onClick={metric.onClick}
              className="text-left rounded-2xl bg-white dark:bg-[#14161B] border border-zinc-200/80 dark:border-zinc-800/80 p-5 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors cursor-pointer"
            >
              <div className="text-xs text-zinc-500 dark:text-zinc-400">{metric.label}</div>
              <div className="font-display text-2xl sm:text-3xl font-bold text-zinc-950 dark:text-white tabular-nums mt-1.5">
                {metric.value}
              </div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                {metric.detail}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* B & C. Student Profile Card & Faculty Profile Card */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {student && (
          <div className="rounded-3xl bg-white dark:bg-[#14161B] border border-zinc-200/80 dark:border-zinc-800/80 p-6 sm:p-7 flex flex-col justify-between">
            <div className="flex flex-col sm:flex-row items-start gap-5">
              <img
                src={student.avatarUrl}
                alt={student.name}
                referrerPolicy="no-referrer"
                className="w-24 h-24 rounded-2xl object-cover object-[58%_18%] border border-zinc-200 dark:border-zinc-700 shadow-sm shrink-0"
              />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-medium text-[#0066CC] dark:text-[#6BB5FF]">
                  Student Profile · {student.semester}
                </div>
                <h2 className="font-display text-xl font-semibold text-zinc-950 dark:text-white mt-0.5">
                  {student.name}
                </h2>
                <div className="text-xs text-zinc-500 dark:text-zinc-400 font-mono tabular-nums mt-1">
                  Roll No: {student.rollNumber} · Class {student.classSection}
                </div>
                <div className="text-sm text-zinc-600 dark:text-zinc-300 mt-2">
                  {student.branch} · {student.department} · {student.university}
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-zinc-100 dark:border-zinc-800/80 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-4 text-xs font-medium text-zinc-600 dark:text-zinc-300">
                {student.linkedinUrl && (
                  <a
                    href={student.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#0066CC] dark:hover:text-[#6BB5FF] flex items-center gap-1"
                  >
                    <span>LinkedIn</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {student.githubUrl && (
                  <a
                    href={student.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#0066CC] dark:hover:text-[#6BB5FF] flex items-center gap-1"
                  >
                    <span>GitHub</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {student.leetcodeUrl && (
                  <a
                    href={student.leetcodeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#0066CC] dark:hover:text-[#6BB5FF] flex items-center gap-1"
                  >
                    <span>LeetCode</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
              <button
                type="button"
                onClick={onOpenProfile}
                className="text-xs font-semibold text-[#0066CC] dark:text-[#6BB5FF] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>View Full Profile</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {faculty && (
          <div className="rounded-3xl bg-white dark:bg-[#14161B] border border-zinc-200/80 dark:border-zinc-800/80 p-6 sm:p-7 flex flex-col justify-between">
            <div className="flex flex-col sm:flex-row items-start gap-5">
              <img
                src={faculty.avatarUrl}
                alt={faculty.name}
                referrerPolicy="no-referrer"
                className="w-24 h-24 rounded-2xl object-cover object-top border border-zinc-200 dark:border-zinc-700 shadow-sm shrink-0"
              />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  Faculty Profile · Course Instructor
                </div>
                <h2 className="font-display text-xl font-semibold text-zinc-950 dark:text-white mt-0.5">
                  {faculty.name}
                </h2>
                <div className="text-xs text-zinc-600 dark:text-zinc-300 mt-1">
                  {faculty.designation} · Department of {faculty.department}
                </div>
                <div className="text-sm text-zinc-500 dark:text-zinc-400 mt-2">
                  Course: {faculty.course} · {faculty.university}
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-zinc-100 dark:border-zinc-800/80 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-zinc-600 dark:text-zinc-300">
                {faculty.otherProfileUrl && (
                  <a
                    href={faculty.otherProfileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#0066CC] dark:hover:text-[#6BB5FF] flex items-center gap-1"
                  >
                    <span>bosubabu.com</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {faculty.googleScholarUrl && (
                  <a
                    href={faculty.googleScholarUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#0066CC] dark:hover:text-[#6BB5FF] flex items-center gap-1"
                  >
                    <span>Google Scholar</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {faculty.researchGateUrl && (
                  <a
                    href={faculty.researchGateUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#0066CC] dark:hover:text-[#6BB5FF] flex items-center gap-1"
                  >
                    <span>ResearchGate</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {!faculty.otherProfileUrl &&
                  !faculty.googleScholarUrl &&
                  !faculty.researchGateUrl && (
                    <span className="font-normal text-zinc-500 dark:text-zinc-400">
                      {faculty.department} · {faculty.university}
                    </span>
                  )}
              </div>
              <button
                type="button"
                onClick={onOpenFacultyPortfolio}
                className="text-xs font-semibold text-[#0066CC] dark:text-[#6BB5FF] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>View Faculty Portfolio</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Course Modules Overview */}
      <section className="rounded-3xl bg-white dark:bg-[#14161B] border border-zinc-200/80 dark:border-zinc-800/80 p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-zinc-100 dark:border-zinc-800/80">
          <div>
            <h2 className="font-display text-2xl font-semibold text-zinc-950 dark:text-white">
              Course Modules
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              Explore Data Science (Modules 01–05) and Cloud Computing (Modules 01–05 · 45 Periods).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 p-1 text-xs font-medium">
              <button
                type="button"
                onClick={() => setProgressSubject('data-science')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  progressSubject === 'data-science'
                    ? 'bg-white dark:bg-[#14161B] text-zinc-950 dark:text-white shadow-xs'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                Data Science
              </button>
              <button
                type="button"
                onClick={() => setProgressSubject('cloud-computing')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  progressSubject === 'cloud-computing'
                    ? 'bg-white dark:bg-[#14161B] text-zinc-950 dark:text-white shadow-xs'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                Cloud Computing
              </button>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('subjects', progressSubject)}
              className="text-sm font-medium text-[#0066CC] dark:text-[#6BB5FF] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>
                Open {progressSubject === 'data-science' ? 'Data Science' : 'Cloud Computing'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mt-6">
          {activeProgressModules.map((mod) => {
            const total = mod.lessonsJson.length;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => onNavigate('subjects', progressSubject)}
                className="text-left p-4 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 hover:border-[#0066CC]/50 dark:hover:border-[#3B9EFF]/50 transition-colors flex flex-col justify-between cursor-pointer"
              >
                <div>
                  <div className="text-xs font-mono text-zinc-500 dark:text-zinc-400 tabular-nums">
                    Module {mod.moduleNumber} · {mod.periods} periods
                  </div>
                  <div className="font-display text-sm font-semibold text-zinc-950 dark:text-white mt-1.5 leading-snug">
                    {mod.title}
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800/70 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                  <span>{total} lessons</span>
                  <span className="font-medium text-[#0066CC] dark:text-[#6BB5FF]">Inspect</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Recently Viewed, Recently Added & Deadlines */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recently Viewed & Recommended Resources */}
        <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#14161B] border border-zinc-200/80 dark:border-zinc-800/80 p-6 sm:p-7">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-zinc-100 dark:border-zinc-800/80">
            <div>
              <h2 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
                Recently Viewed & Added Resources
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Opening any resource updates live library view telemetry.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('subjects', 'data-science')}
              className="text-xs font-medium text-[#0066CC] dark:text-[#6BB5FF] hover:underline cursor-pointer"
            >
              Browse Library
            </button>
          </div>

          <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80 mt-2">
            {(recentlyViewed.length ? recentlyViewed : recentlyAdded).map((res) => (
              <div
                key={res.id}
                className="py-3.5 flex items-start justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">
                    {res.resourceType} · {res.topic || res.section} ·{' '}
                    <span className="tabular-nums">{res.viewCount} views</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenResource(res)}
                    className="text-left text-sm font-medium text-zinc-950 dark:text-white hover:text-[#0066CC] dark:hover:text-[#6BB5FF] mt-0.5 cursor-pointer"
                  >
                    {res.title}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenResource(res)}
                  aria-label={`Open ${res.title}`}
                  className="p-2 rounded-lg text-zinc-400 hover:text-[#0066CC] hover:bg-zinc-100 dark:hover:bg-zinc-800 shrink-0 cursor-pointer"
                >
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Hackathons & Deadlines */}
        <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#14161B] border border-zinc-200/80 dark:border-zinc-800/80 p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-zinc-100 dark:border-zinc-800/80">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#0066CC] dark:text-[#6BB5FF]" />
                <h2 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
                  Upcoming Deadlines
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('hackathon')}
                className="text-xs font-medium text-[#0066CC] dark:text-[#6BB5FF] hover:underline cursor-pointer"
              >
                All Hackathons
              </button>
            </div>

            <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80 mt-2">
              {deadlines.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => onNavigate(d.section)}
                  className="w-full text-left py-3.5 flex items-center justify-between gap-3 hover:opacity-80 transition-opacity cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-zinc-950 dark:text-white truncate">
                      {d.title}
                    </div>
                    <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                      {d.category}
                    </div>
                  </div>
                  <span className="font-mono text-xs font-medium text-amber-700 dark:text-amber-400 tabular-nums shrink-0">
                    {d.date}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-zinc-100 dark:border-zinc-800/80 grid grid-cols-3 gap-2">
            {[
              { label: 'Subjects', icon: BookOpen, section: 'subjects' as NavSection },
              { label: 'Hackathons', icon: Trophy, section: 'hackathon' as NavSection },
              { label: 'Projects', icon: FolderGit2, section: 'projects' as NavSection },
            ].map((q) => (
              <button
                key={q.label}
                type="button"
                onClick={() => onNavigate(q.section, q.section === 'subjects' ? 'data-science' : undefined)}
                className="px-3 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-900/70 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-medium text-zinc-800 dark:text-zinc-200 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <q.icon className="w-3.5 h-3.5 text-zinc-500" />
                <span>{q.label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Featured & Recently Updated Projects */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-zinc-950 dark:text-white">
              Featured & Recently Updated Projects
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              Preserved engineering portfolio spanning Data Science, Space Systems, Full Stack, and Cloud.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="text-sm font-medium text-[#0066CC] dark:text-[#6BB5FF] hover:underline flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <span>All {data.projects.length} Projects</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {(featuredProjects.length ? featuredProjects : recentlyUpdatedProjects).map((proj) => (
            <button
              key={proj.id}
              type="button"
              onClick={() => onNavigate('projects')}
              className="text-left group rounded-2xl bg-white dark:bg-[#14161B] border border-zinc-200/80 dark:border-zinc-800/80 overflow-hidden hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors flex flex-col justify-between cursor-pointer"
            >
              <div>
                {proj.coverImage ? (
                  <div className="aspect-[4/3] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-900">
                    <img
                      src={proj.coverImage}
                      alt={proj.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                    />
                  </div>
                ) : (
                  <div className="aspect-[4/3] w-full bg-gradient-to-br from-zinc-100 via-zinc-50 to-blue-50/60 dark:from-zinc-900 dark:via-zinc-900 dark:to-blue-950/30 p-5 flex flex-col justify-between border-b border-zinc-100 dark:border-zinc-800/80">
                    <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
                      {proj.projectDate}
                    </span>
                    <div className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100 leading-snug">
                      {proj.title}
                    </div>
                  </div>
                )}

                <div className="p-5">
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">
                    {proj.category} · {proj.status}
                  </div>
                  <h3 className="font-display text-base font-semibold text-zinc-950 dark:text-white mt-1.5 line-clamp-1">
                    {proj.title}
                  </h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1.5 line-clamp-2 leading-relaxed">
                    {proj.description}
                  </p>
                </div>
              </div>

              <div className="px-5 pb-4 text-xs text-zinc-500 dark:text-zinc-400 truncate">
                {proj.technologiesJson.slice(0, 3).join(' · ')}
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
