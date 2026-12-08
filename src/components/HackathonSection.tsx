import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  Plus,
  Search,
  Trophy,
  X,
} from 'lucide-react';
import type { HackathonRecord } from '../types.ts';

interface HackathonSectionProps {
  hackathons: HackathonRecord[];
  onCreateHackathon: (payload: Record<string, unknown>) => Promise<boolean>;
  onUpdateHackathon: (id: number, payload: Record<string, unknown>) => Promise<void>;
}

export function HackathonSection({
  hackathons,
  onCreateHackathon,
  onUpdateHackathon,
}: HackathonSectionProps) {
  const [statusFilter, setStatusFilter] = useState<'All' | 'Upcoming' | 'Ongoing' | 'Completed'>('All');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'deadline' | 'name'>('deadline');
  const [selected, setSelected] = useState<HackathonRecord | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  const [form, setForm] = useState({
    name: '',
    organizer: '',
    theme: '',
    status: 'Upcoming',
    description: '',
    problemStatements: '',
    registrationLink: '',
    registrationDeadline: '2027-01-30',
    eventDate: '2027-02-15',
    teamDetails: '',
    prizeInfo: '',
    officialWebsite: '',
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...hackathons]
      .filter((h) => {
        if (statusFilter !== 'All' && h.status !== statusFilter) return false;
        if (favoritesOnly && !h.isFavorite) return false;
        if (!q) return true;
        return (
          h.name.toLowerCase().includes(q) ||
          h.organizer.toLowerCase().includes(q) ||
          h.theme.toLowerCase().includes(q) ||
          h.description.toLowerCase().includes(q)
        );
      })
      .sort((a, b) =>
        sortBy === 'name'
          ? a.name.localeCompare(b.name)
          : a.registrationDeadline.localeCompare(b.registrationDeadline)
      );
  }, [hackathons, statusFilter, favoritesOnly, search, sortBy]);

  const counts = useMemo(
    () => ({
      all: hackathons.length,
      upcoming: hackathons.filter((h) => h.status === 'Upcoming').length,
      ongoing: hackathons.filter((h) => h.status === 'Ongoing').length,
      completed: hackathons.filter((h) => h.status === 'Completed').length,
    }),
    [hackathons]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await onCreateHackathon({
      ...form,
      problemStatements: form.problemStatements
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    });
    if (ok) {
      setAddOpen(false);
      setForm({
        name: '',
        organizer: '',
        theme: '',
        status: 'Upcoming',
        description: '',
        problemStatements: '',
        registrationLink: '',
        registrationDeadline: '2027-01-30',
        eventDate: '2027-02-15',
        teamDetails: '',
        prizeInfo: '',
        officialWebsite: '',
      });
    }
  };

  return (
    <div className="space-y-8 pb-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
            Hackathon Hub
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Track upcoming, ongoing, and completed hackathons with team rosters, problem statements, submissions, and certificates.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-[#0066CC] hover:bg-[#0055B3] text-white text-sm font-medium flex items-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Add Hackathon</span>
        </button>
      </div>

      {/* Filter & Sort Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800">
          {(
            [
              { id: 'All', label: `All (${counts.all})` },
              { id: 'Upcoming', label: `Upcoming (${counts.upcoming})` },
              { id: 'Ongoing', label: `Ongoing (${counts.ongoing})` },
              { id: 'Completed', label: `Completed (${counts.completed})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                statusFilter === tab.id
                  ? 'bg-white dark:bg-[#1C1F26] text-zinc-950 dark:text-white shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 flex-1 justify-end min-w-[260px]">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search hackathons..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-[#14161B] text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-[#0066CC]"
            />
          </div>

          <button
            type="button"
            onClick={() => setFavoritesOnly((prev) => !prev)}
            className={`px-3 py-2 rounded-xl border text-xs font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              favoritesOnly
                ? 'bg-[#0066CC] border-[#0066CC] text-white'
                : 'border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Saved</span>
          </button>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'deadline' | 'name')}
            className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-[#14161B] text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            <option value="deadline">Sort: Deadline</option>
            <option value="name">Sort: Name</option>
          </select>
        </div>
      </div>

      {/* Hackathons Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#14161B] border border-zinc-200/80 dark:border-zinc-800/80 p-14 text-center">
          <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
            No hackathons match your current filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filtered.map((hack) => (
            <article
              key={hack.id}
              className="rounded-2xl bg-white dark:bg-[#14161B] border border-zinc-200/80 dark:border-zinc-800/80 p-6 flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">
                    <span
                      className={`font-semibold ${
                        hack.status === 'Ongoing'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : hack.status === 'Upcoming'
                            ? 'text-[#0066CC] dark:text-[#6BB5FF]'
                            : 'text-zinc-600 dark:text-zinc-400'
                      }`}
                    >
                      {hack.status}
                    </span>
                    <span aria-hidden="true"> · </span>
                    <span>{hack.organizer}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateHackathon(hack.id, { isFavorite: !hack.isFavorite })
                    }
                    aria-label={hack.isFavorite ? 'Remove favorite' : 'Save hackathon'}
                    className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                      hack.isFavorite
                        ? 'text-amber-500 bg-amber-50 dark:bg-amber-950/30'
                        : 'text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                    }`}
                  >
                    <Bookmark
                      className="w-4 h-4"
                      fill={hack.isFavorite ? 'currentColor' : 'none'}
                    />
                  </button>
                </div>

                <h2 className="font-display text-xl font-semibold text-zinc-950 dark:text-white mt-1.5">
                  {hack.name}
                </h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2 leading-relaxed">
                  {hack.description}
                </p>

                <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800/80 text-xs">
                  <div>
                    <div className="text-zinc-500 dark:text-zinc-400">Registration Deadline</div>
                    <div className="font-mono font-medium text-zinc-900 dark:text-zinc-100 tabular-nums mt-0.5">
                      {hack.registrationDeadline}
                    </div>
                  </div>
                  <div>
                    <div className="text-zinc-500 dark:text-zinc-400">Event Schedule</div>
                    <div className="font-mono font-medium text-zinc-900 dark:text-zinc-100 tabular-nums mt-0.5">
                      {hack.eventDate}
                    </div>
                  </div>
                  <div>
                    <div className="text-zinc-500 dark:text-zinc-400">Theme</div>
                    <div className="font-medium text-zinc-900 dark:text-zinc-100 mt-0.5 line-clamp-1">
                      {hack.theme}
                    </div>
                  </div>
                  <div>
                    <div className="text-zinc-500 dark:text-zinc-400">Prize / Recognition</div>
                    <div className="font-medium text-zinc-900 dark:text-zinc-100 mt-0.5 line-clamp-1">
                      {hack.prizeInfo || 'Certificates & Awards'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800/80 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-zinc-500 dark:text-zinc-400">Status:</span>
                  <select
                    value={hack.registrationStatus}
                    onChange={(e) =>
                      onUpdateHackathon(hack.id, { registrationStatus: e.target.value })
                    }
                    className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-2.5 py-1 text-xs font-medium text-zinc-800 dark:text-zinc-200"
                  >
                    <option value="Not Registered">Not Registered</option>
                    <option value="Interested">Interested</option>
                    <option value="Registered">Registered</option>
                    <option value="Submitted">Submitted</option>
                  </select>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSelected(hack)}
                    className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 hover:text-[#0066CC] dark:hover:text-[#6BB5FF] cursor-pointer"
                  >
                    View Dossier
                  </button>
                  {hack.registrationLink && (
                    <a
                      href={hack.registrationLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-[#0066CC] dark:text-[#6BB5FF] hover:underline flex items-center gap-1"
                    >
                      <span>Official Portal</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Detail Dossier Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-zinc-950/55 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#14161B] border border-zinc-200 dark:border-zinc-800 p-6 sm:p-7 space-y-5 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-zinc-100 dark:border-zinc-800">
              <div>
                <div className="text-xs text-[#0066CC] dark:text-[#6BB5FF] font-medium">
                  {selected.status} · {selected.organizer}
                </div>
                <h3 className="font-display text-2xl font-semibold text-zinc-950 dark:text-white mt-1">
                  {selected.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1.5 rounded-lg text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
              {selected.description}
            </p>

            {selected.problemStatementsJson.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                  Problem Statements
                </h4>
                <ul className="mt-2 space-y-2 text-sm text-zinc-800 dark:text-zinc-200">
                  {selected.problemStatementsJson.map((ps, i) => (
                    <li
                      key={i}
                      className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200/70 dark:border-zinc-800"
                    >
                      {ps}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm pt-2 border-t border-zinc-100 dark:border-zinc-800">
              <div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">Team Details</div>
                <div className="font-medium text-zinc-900 dark:text-zinc-100 mt-0.5">
                  {selected.teamDetails || 'Solo / Open Team'}
                </div>
              </div>
              <div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">Submission Details</div>
                <div className="font-medium text-zinc-900 dark:text-zinc-100 mt-0.5">
                  {selected.submissionDetails || 'Standard deck & prototype repository'}
                </div>
              </div>
              <div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">Outcome / Result</div>
                <div className="font-medium text-zinc-900 dark:text-zinc-100 mt-0.5 flex items-center gap-1.5">
                  <Trophy className="w-3.5 h-3.5 text-amber-500" />
                  <span>{selected.result || 'Pending evaluation'}</span>
                </div>
              </div>
              <div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">Prizes</div>
                <div className="font-medium text-zinc-900 dark:text-zinc-100 mt-0.5">
                  {selected.prizeInfo || 'Official Certificates & Mentorship'}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 text-xs font-semibold">
              {selected.officialWebsite && (
                <a
                  href={selected.officialWebsite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#0066CC] dark:text-[#6BB5FF] hover:underline flex items-center gap-1"
                >
                  <span>Official Website</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              )}
              {selected.projectLink && (
                <a
                  href={selected.projectLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-zinc-800 dark:text-zinc-200 hover:underline flex items-center gap-1"
                >
                  <span>Project Repository</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              )}
              {selected.certificateUrl && (
                <a
                  href={selected.certificateUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
                >
                  <span>Certificate Reference</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add Hackathon Modal */}
      {addOpen && (
        <div
          className="fixed inset-0 z-50 bg-zinc-950/55 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setAddOpen(false)}
        >
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#14161B] border border-zinc-200 dark:border-zinc-800 p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
                Add Hackathon
              </h3>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                Hackathon Name
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
                />
              </label>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                Organizer
                <input
                  type="text"
                  required
                  value={form.organizer}
                  onChange={(e) => setForm({ ...form, organizer: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
                />
              </label>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                Status
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
                >
                  <option value="Upcoming">Upcoming</option>
                  <option value="Ongoing">Ongoing</option>
                  <option value="Completed">Completed</option>
                </select>
              </label>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                Theme
                <input
                  type="text"
                  value={form.theme}
                  onChange={(e) => setForm({ ...form, theme: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
                />
              </label>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                Registration Deadline
                <input
                  type="date"
                  required
                  value={form.registrationDeadline}
                  onChange={(e) => setForm({ ...form, registrationDeadline: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
                />
              </label>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                Event Date
                <input
                  type="text"
                  required
                  value={form.eventDate}
                  onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
                />
              </label>
            </div>

            <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
              Description
              <textarea
                rows={2}
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="mt-1 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
              />
            </label>

            <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
              Problem Statements (one per line)
              <textarea
                rows={2}
                value={form.problemStatements}
                onChange={(e) => setForm({ ...form, problemStatements: e.target.value })}
                className="mt-1 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                Prize Pool
                <input
                  type="text"
                  value={form.prizeInfo}
                  onChange={(e) => setForm({ ...form, prizeInfo: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
                />
              </label>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                Registration / Official URL
                <input
                  type="url"
                  value={form.registrationLink}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      registrationLink: e.target.value,
                      officialWebsite: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
                />
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 text-sm text-zinc-700 dark:text-zinc-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#0066CC] hover:bg-[#0055B3] text-white text-sm font-medium cursor-pointer"
              >
                Save Hackathon
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
