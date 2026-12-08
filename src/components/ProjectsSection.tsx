import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { ProjectRecord } from '../types.ts';

const PROJECT_CATEGORIES = [
  'All',
  'Data Science',
  'Artificial Intelligence',
  'Machine Learning',
  'Web Development',
  'Full Stack Development',
  'Java Applications',
  'Python Applications',
  'Cloud Computing',
  'Hackathon Projects',
  'Personal Projects',
  'Academic Projects',
];

interface ProjectsSectionProps {
  projects: ProjectRecord[];
  onCreateProject: (payload: Record<string, unknown>) => Promise<boolean>;
  onUpdateProject: (id: number, payload: Record<string, unknown>) => Promise<boolean>;
  onDeleteProject: (id: number) => Promise<void>;
}

const EMPTY_FORM = {
  title: '',
  description: '',
  category: 'Data Science',
  technologies: '',
  status: 'In Progress',
  githubUrl: '',
  liveDemoUrl: '',
  documentation: '',
  teamMembers: 'P Yaswanth',
  projectDate: '2026-12',
  relatedHackathon: '',
  featured: false,
};

export function ProjectsSection({
  projects,
  onCreateProject,
  onUpdateProject,
  onDeleteProject,
}: ProjectsSectionProps) {
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'updated' | 'date' | 'title'>('updated');
  const [viewing, setViewing] = useState<ProjectRecord | null>(null);
  const [editingProject, setEditingProject] = useState<ProjectRecord | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ProjectRecord | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...projects]
      .filter((p) => {
        if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
        if (!q) return true;
        return (
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.technologiesJson.some((t) => t.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (sortBy === 'title') return a.title.localeCompare(b.title);
        if (sortBy === 'date') return b.projectDate.localeCompare(a.projectDate);
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      });
  }, [projects, categoryFilter, search, sortBy]);

  const openAddModal = () => {
    setEditingProject(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (project: ProjectRecord) => {
    setEditingProject(project);
    setForm({
      title: project.title,
      description: project.description,
      category: project.category,
      technologies: project.technologiesJson.join(', '),
      status: project.status,
      githubUrl: project.githubUrl,
      liveDemoUrl: project.liveDemoUrl,
      documentation: project.documentation,
      teamMembers: project.teamMembers,
      projectDate: project.projectDate,
      relatedHackathon: project.relatedHackathon,
      featured: project.featured,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title: form.title,
      description: form.description,
      category: form.category,
      technologies: form.technologies
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      status: form.status,
      githubUrl: form.githubUrl,
      liveDemoUrl: form.liveDemoUrl,
      documentation: form.documentation,
      teamMembers: form.teamMembers,
      projectDate: form.projectDate,
      relatedHackathon: form.relatedHackathon,
      featured: form.featured,
    };

    const ok = editingProject
      ? await onUpdateProject(editingProject.id, payload)
      : await onCreateProject(payload);

    if (ok) {
      setModalOpen(false);
      setEditingProject(null);
    }
  };

  return (
    <div className="space-y-8 pb-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
            Projects Portfolio
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Centralized portfolio preserving Sirius, Flavourful Feast, DataScience Digital Library, MelodyX, and ongoing engineering builds.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="px-4 py-2.5 rounded-xl bg-[#0066CC] hover:bg-[#0055B3] text-white text-sm font-medium flex items-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Add Project</span>
        </button>
      </div>

      {/* Search, Category Filter & Sort */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects by title, stack, or domain..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-[#14161B] text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-[#0066CC]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-[#14161B] text-xs font-medium text-zinc-800 dark:text-zinc-200"
          >
            {PROJECT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Categories' : cat}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'updated' | 'date' | 'title')}
            className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-[#14161B] text-xs font-medium text-zinc-800 dark:text-zinc-200"
          >
            <option value="updated">Sort: Recently Updated</option>
            <option value="date">Sort: Project Date</option>
            <option value="title">Sort: Title A–Z</option>
          </select>
        </div>
      </div>

      {/* Projects Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#14161B] border border-zinc-200/80 dark:border-zinc-800/80 p-14 text-center">
          <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
            No projects found matching your filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((proj) => (
            <article
              key={proj.id}
              className="rounded-2xl bg-white dark:bg-[#14161B] border border-zinc-200/80 dark:border-zinc-800/80 overflow-hidden flex flex-col justify-between"
            >
              <div>
                {proj.coverImage ? (
                  <div className="aspect-[16/10] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-900">
                    <img
                      src={proj.coverImage}
                      alt={proj.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="aspect-[16/10] w-full bg-gradient-to-br from-zinc-100 via-white to-blue-50/50 dark:from-zinc-900 dark:via-[#14161B] dark:to-blue-950/30 p-5 flex flex-col justify-between border-b border-zinc-100 dark:border-zinc-800/80">
                    <div className="text-xs font-mono text-zinc-500 dark:text-zinc-400 tabular-nums">
                      {proj.projectDate} · {proj.category}
                    </div>
                    <div className="font-display text-xl font-semibold text-zinc-950 dark:text-white leading-snug">
                      {proj.title}
                    </div>
                  </div>
                )}

                <div className="p-5">
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">
                    <span>{proj.category}</span>
                    <span aria-hidden="true"> · </span>
                    <span className="font-medium text-zinc-800 dark:text-zinc-200">
                      {proj.status}
                    </span>
                    <span aria-hidden="true"> · </span>
                    <span className="font-mono tabular-nums">{proj.projectDate}</span>
                  </div>
                  <h2 className="font-display text-lg font-semibold text-zinc-950 dark:text-white mt-1.5">
                    {proj.title}
                  </h2>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2 line-clamp-3 leading-relaxed">
                    {proj.description}
                  </p>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-3.5">
                    {proj.technologiesJson.join(' · ')}
                  </div>
                </div>
              </div>

              <div className="px-5 py-3.5 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setViewing(proj)}
                    className="text-zinc-900 dark:text-white hover:text-[#0066CC] dark:hover:text-[#6BB5FF] cursor-pointer"
                  >
                    Details
                  </button>
                  {proj.githubUrl && (
                    <a
                      href={proj.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#0066CC] dark:text-[#6BB5FF] hover:underline flex items-center gap-0.5"
                    >
                      <span>GitHub</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </a>
                  )}
                  {proj.liveDemoUrl && (
                    <a
                      href={proj.liveDemoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-zinc-600 dark:text-zinc-300 hover:underline flex items-center gap-0.5"
                    >
                      <span>Demo</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </a>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEditModal(proj)}
                    aria-label={`Edit ${proj.title}`}
                    className="p-1.5 rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(proj)}
                    aria-label={`Delete ${proj.title}`}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* View Project Details Modal */}
      {viewing && (
        <div
          className="fixed inset-0 z-50 bg-zinc-950/55 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setViewing(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#14161B] border border-zinc-200 dark:border-zinc-800 p-6 sm:p-7 space-y-5 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-zinc-100 dark:border-zinc-800">
              <div>
                <div className="text-xs text-[#0066CC] dark:text-[#6BB5FF] font-medium">
                  {viewing.category} · {viewing.status} · {viewing.projectDate}
                </div>
                <h3 className="font-display text-2xl font-semibold text-zinc-950 dark:text-white mt-1">
                  {viewing.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setViewing(null)}
                className="p-1.5 rounded-lg text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
              {viewing.description}
            </p>

            {viewing.documentation && (
              <div>
                <h4 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                  Architecture & Documentation Notes
                </h4>
                <p className="text-sm text-zinc-700 dark:text-zinc-300 mt-1.5 leading-relaxed">
                  {viewing.documentation}
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 text-sm">
              <div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">Technologies Used</div>
                <div className="font-medium text-zinc-900 dark:text-zinc-100 mt-0.5">
                  {viewing.technologiesJson.join(', ')}
                </div>
              </div>
              <div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">Team Members</div>
                <div className="font-medium text-zinc-900 dark:text-zinc-100 mt-0.5">
                  {viewing.teamMembers}
                </div>
              </div>
              {viewing.relatedHackathon && (
                <div className="sm:col-span-2">
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">Related Hackathon</div>
                  <div className="font-medium text-zinc-900 dark:text-zinc-100 mt-0.5">
                    {viewing.relatedHackathon}
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 text-xs font-semibold">
              {viewing.githubUrl && (
                <a
                  href={viewing.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#0066CC] dark:text-[#6BB5FF] hover:underline flex items-center gap-1"
                >
                  <span>Open GitHub Repository</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              )}
              {viewing.liveDemoUrl && (
                <a
                  href={viewing.liveDemoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-zinc-800 dark:text-zinc-200 hover:underline flex items-center gap-1"
                >
                  <span>Open Live Demo</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Project Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-zinc-950/55 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#14161B] border border-zinc-200 dark:border-zinc-800 p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
                {editingProject ? 'Edit Project' : 'Add New Project'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
              Project Title
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="mt-1 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                Category
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
                >
                  {PROJECT_CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                Status
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
                >
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="Published">Published</option>
                  <option value="Prototype">Prototype</option>
                </select>
              </label>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                Project Date (YYYY-MM)
                <input
                  type="text"
                  required
                  value={form.projectDate}
                  onChange={(e) => setForm({ ...form, projectDate: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm font-mono text-zinc-900 dark:text-white"
                />
              </label>
            </div>

            <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
              Description
              <textarea
                rows={3}
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="mt-1 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
              />
            </label>

            <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
              Technologies Used (comma-separated)
              <input
                type="text"
                value={form.technologies}
                onChange={(e) => setForm({ ...form, technologies: e.target.value })}
                placeholder="Python, React, PostgreSQL, Docker"
                className="mt-1 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                GitHub Repository URL
                <input
                  type="url"
                  value={form.githubUrl}
                  onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
                />
              </label>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                Live Demo URL
                <input
                  type="url"
                  value={form.liveDemoUrl}
                  onChange={(e) => setForm({ ...form, liveDemoUrl: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
                />
              </label>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                Team Members
                <input
                  type="text"
                  value={form.teamMembers}
                  onChange={(e) => setForm({ ...form, teamMembers: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
                />
              </label>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                Related Hackathon (optional)
                <input
                  type="text"
                  value={form.relatedHackathon}
                  onChange={(e) => setForm({ ...form, relatedHackathon: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
                />
              </label>
            </div>

            <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
              Documentation Summary
              <textarea
                rows={2}
                value={form.documentation}
                onChange={(e) => setForm({ ...form, documentation: e.target.value })}
                className="mt-1 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
              />
            </label>

            <label className="flex items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                className="rounded border-zinc-300"
              />
              <span>Feature on Home Dashboard</span>
            </label>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 text-sm text-zinc-700 dark:text-zinc-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#0066CC] hover:bg-[#0055B3] text-white text-sm font-medium cursor-pointer"
              >
                {editingProject ? 'Update Project' : 'Create Project'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Safe Deletion Confirmation Dialog */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 bg-zinc-950/55 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#14161B] border border-zinc-200 dark:border-zinc-800 p-6 shadow-2xl"
          >
            <h3 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
              Confirm Safe Deletion
            </h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2 leading-relaxed">
              Are you sure you want to permanently remove{' '}
              <strong className="text-zinc-950 dark:text-white">{deleteTarget.title}</strong> from
              your portfolio database? This action cannot be undone.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 text-sm text-zinc-700 dark:text-zinc-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  await onDeleteProject(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium cursor-pointer"
              >
                Delete Project
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
