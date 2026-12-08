import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Building2,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  Link2,
  Pencil,
  Save,
  Trophy,
  Upload,
  X,
} from 'lucide-react';
import type {
  HackathonRecord,
  NavSection,
  ProjectRecord,
  StudentProfile,
  SubjectSlug,
} from '../types.ts';
import { MbuLogoMark } from './Navbar.tsx';

interface StudentProfilePageProps {
  profile: StudentProfile;
  projects: ProjectRecord[];
  hackathons: HackathonRecord[];
  onBack: () => void;
  onNavigate: (section: NavSection, subject?: SubjectSlug) => void;
  onSaveProfile: (updates: Partial<StudentProfile>) => Promise<boolean>;
  onUploadPhoto: (dataUrl: string) => Promise<string | null>;
}

export function ProfileModal({
  profile,
  projects,
  hackathons,
  onBack,
  onNavigate,
  onSaveProfile,
  onUploadPhoto,
}: StudentProfilePageProps) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [form, setForm] = useState(profile);

  useEffect(() => {
    setForm(profile);
  }, [profile, editing]);

  const handlePhotoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result === 'string') {
        setUploadingPhoto(true);
        const uploadedUrl = await onUploadPhoto(reader.result);
        setUploadingPhoto(false);
        if (uploadedUrl) {
          setForm((prev) => ({ ...prev, avatarUrl: uploadedUrl }));
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const ok = await onSaveProfile(form);
    setSaving(false);
    if (ok) {
      setEditing(false);
    }
  };

  const socialLinks = [
    { label: 'LinkedIn', url: profile.linkedinUrl },
    { label: 'GitHub', url: profile.githubUrl },
    { label: 'Portfolio Website', url: profile.portfolioUrl },
    { label: 'LeetCode Profile', url: profile.leetcodeUrl },
  ].filter((item) => Boolean(item.url?.trim()));

  const featuredProjects = projects.slice(0, 4);
  const recentHackathons = hackathons.slice(0, 4);

  return (
    <div className="space-y-8 pb-20">
      {/* Top Breadcrumb & Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>
          <span className="text-zinc-300 dark:text-zinc-700">/</span>
          <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            Student Profile
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          {!editing ? (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="px-4 py-2 rounded-xl bg-[#0066CC] hover:bg-[#0052A3] text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Edit Profile</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Cancel Editing</span>
            </button>
          )}
        </div>
      </div>

      {editing ? (
        /* ==================== FULL-WIDTH EDIT STUDENT PROFILE ==================== */
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl bg-white dark:bg-[#14161B] border border-zinc-200/90 dark:border-zinc-800 p-6 sm:p-10 space-y-6 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-zinc-100 dark:border-zinc-800">
            <div>
              <h1 className="font-display text-xl font-semibold text-zinc-950 dark:text-white">
                Edit Student Profile & Social Links
              </h1>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Update your academic identity, profile photograph, bio, and external developer profiles.
              </p>
            </div>
            <button
              type="submit"
              disabled={saving || uploadingPhoto}
              className="px-5 py-2 rounded-xl bg-[#0066CC] hover:bg-[#0055B3] disabled:opacity-60 text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>

          {/* Profile Photograph Upload */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-zinc-800">
            <img
              src={form.avatarUrl}
              alt={form.name}
              referrerPolicy="no-referrer"
              className="w-24 h-24 rounded-2xl object-cover object-[58%_18%] border border-zinc-200 dark:border-zinc-700 shrink-0"
            />
            <div>
              <div className="text-sm font-medium text-zinc-900 dark:text-white">
                Profile Photograph
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Upload a crisp JPG, PNG, or WebP portrait (max 5 MB).
              </p>
              <label className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-medium text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingPhoto ? 'Uploading...' : 'Change Photograph'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoFile}
                  disabled={uploadingPhoto}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
              Full Name
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
              />
            </label>
            <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
              Roll Number
              <input
                type="text"
                required
                value={form.rollNumber}
                onChange={(e) => setForm({ ...form, rollNumber: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm font-mono text-zinc-900 dark:text-white"
              />
            </label>
            <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
              Class Section
              <input
                type="text"
                required
                value={form.classSection}
                onChange={(e) => setForm({ ...form, classSection: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
              />
            </label>
            <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
              Semester
              <input
                type="text"
                required
                value={form.semester}
                onChange={(e) => setForm({ ...form, semester: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
              LinkedIn URL
              <input
                type="url"
                value={form.linkedinUrl}
                onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
              />
            </label>
            <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
              GitHub URL
              <input
                type="url"
                value={form.githubUrl}
                onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
              />
            </label>
            <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
              Portfolio URL
              <input
                type="url"
                value={form.portfolioUrl}
                onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
              />
            </label>
            <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
              LeetCode URL
              <input
                type="url"
                value={form.leetcodeUrl}
                onChange={(e) => setForm({ ...form, leetcodeUrl: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
              />
            </label>
          </div>

          <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
            Academic Bio
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white"
            />
          </label>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-100 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-700 dark:text-zinc-300 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploadingPhoto}
              className="px-5 py-2 rounded-xl bg-[#0066CC] hover:bg-[#0055B3] disabled:opacity-60 text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      ) : (
        /* ==================== FULL-SCREEN STUDENT PROFILE VIEW ==================== */
        <div className="space-y-8">
          {/* Student Hero Card */}
          <section className="rounded-3xl bg-white dark:bg-[#14161B] border border-zinc-200/90 dark:border-zinc-800 p-6 sm:p-10 shadow-sm">
            <div className="flex flex-col md:flex-row items-start gap-8">
              <div className="shrink-0">
                <img
                  src={profile.avatarUrl}
                  alt={profile.name}
                  referrerPolicy="no-referrer"
                  className="w-36 h-36 sm:w-44 sm:h-44 rounded-3xl object-cover object-[58%_18%] border border-zinc-200 dark:border-zinc-700 shadow-md"
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-3">
                  <MbuLogoMark className="h-9 w-9" padding="p-0.5" />
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">
                    <span className="font-semibold text-zinc-900 dark:text-zinc-200">
                      {profile.university}
                    </span>{' '}
                    · {profile.department}
                  </div>
                </div>

                <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                  {profile.name}
                </h1>

                <p className="mt-2 text-base font-medium text-[#0066CC] dark:text-[#6BB5FF]">
                  B.Tech {profile.branch} · Class {profile.classSection} · {profile.semester}
                </p>

                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400 font-mono tabular-nums">
                  Roll Number: <span className="text-zinc-900 dark:text-zinc-100 font-medium">{profile.rollNumber}</span>
                </p>

                {profile.bio && (
                  <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-300 max-w-3xl">
                    {profile.bio}
                  </p>
                )}

                {socialLinks.length > 0 && (
                  <div className="mt-5 pt-4 border-t border-zinc-100 dark:border-zinc-800/80 flex flex-wrap items-center gap-5 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    {socialLinks.map((link) => (
                      <a
                        key={link.label}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 hover:text-[#0066CC] dark:hover:text-[#6BB5FF] transition-colors"
                      >
                        <span>{link.label}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Main Structured Full-Width Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Primary Column */}
            <div className="lg:col-span-8 space-y-6">
              {/* Academic Identity Details */}
              <section className="rounded-3xl bg-white dark:bg-[#14161B] border border-zinc-200/90 dark:border-zinc-800 p-6 sm:p-7">
                <div className="flex items-center gap-2.5 mb-5">
                  <GraduationCap className="w-4 h-4 text-[#0066CC] dark:text-[#6BB5FF]" />
                  <h2 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
                    Academic Identity & Enrollment
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/70 dark:border-zinc-800">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-zinc-500 dark:text-zinc-400">
                      University
                    </div>
                    <div className="text-sm font-medium text-zinc-950 dark:text-white mt-1.5">
                      {profile.university}
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/70 dark:border-zinc-800">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-zinc-500 dark:text-zinc-400">
                      Department
                    </div>
                    <div className="text-sm font-medium text-zinc-950 dark:text-white mt-1.5">
                      {profile.department}
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/70 dark:border-zinc-800">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-zinc-500 dark:text-zinc-400">
                      Branch & Section
                    </div>
                    <div className="text-sm font-medium text-zinc-950 dark:text-white mt-1.5">
                      {profile.branch} · {profile.classSection}
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/70 dark:border-zinc-800">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-zinc-500 dark:text-zinc-400">
                      Roll Number
                    </div>
                    <div className="text-sm font-mono font-medium text-zinc-950 dark:text-white tabular-nums mt-1.5">
                      {profile.rollNumber}
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/70 dark:border-zinc-800">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-zinc-500 dark:text-zinc-400">
                      Current Semester
                    </div>
                    <div className="text-sm font-medium text-zinc-950 dark:text-white mt-1.5">
                      {profile.semester}
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/70 dark:border-zinc-800">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-zinc-500 dark:text-zinc-400">
                      Campus Location
                    </div>
                    <div className="text-sm font-medium text-zinc-950 dark:text-white mt-1.5">
                      Sree Sainath Nagar, Tirupati
                    </div>
                  </div>
                  {profile.email && (
                    <div className="sm:col-span-2 lg:col-span-3 p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/70 dark:border-zinc-800">
                      <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-zinc-500 dark:text-zinc-400">
                        Institutional Email
                      </div>
                      <div className="text-sm font-medium text-zinc-950 dark:text-white mt-1.5">
                        {profile.email}
                      </div>
                    </div>
                  )}
                </div>
              </section>

              {/* Projects Portfolio Preview */}
              <section className="rounded-3xl bg-white dark:bg-[#14161B] border border-zinc-200/90 dark:border-zinc-800 p-6 sm:p-7">
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div className="flex items-center gap-2.5">
                    <FolderGit2 className="w-4 h-4 text-[#0066CC] dark:text-[#6BB5FF]" />
                    <h2 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
                      Engineering Portfolio Projects
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('projects')}
                    className="text-xs font-medium text-[#0066CC] dark:text-[#6BB5FF] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>All {projects.length} Projects</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                  {featuredProjects.map((proj) => (
                    <div
                      key={proj.id}
                      className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-zinc-950 dark:text-white">
                          {proj.title}
                        </div>
                        <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                          {proj.category} · {proj.status} · {proj.technologiesJson.slice(0, 4).join(', ')}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onNavigate('projects')}
                        className="shrink-0 text-xs font-medium text-[#0066CC] dark:text-[#6BB5FF] hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>Inspect</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </section>

              {/* Hackathons Summary */}
              <section className="rounded-3xl bg-white dark:bg-[#14161B] border border-zinc-200/90 dark:border-zinc-800 p-6 sm:p-7">
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div className="flex items-center gap-2.5">
                    <Trophy className="w-4 h-4 text-[#0066CC] dark:text-[#6BB5FF]" />
                    <h2 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
                      Hackathon Activity
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('hackathon')}
                    className="text-xs font-medium text-[#0066CC] dark:text-[#6BB5FF] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Open Hackathon Hub</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                  {recentHackathons.map((hack) => (
                    <div
                      key={hack.id}
                      className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-zinc-950 dark:text-white">
                          {hack.name}
                        </div>
                        <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                          {hack.organizer} · {hack.status} · {hack.registrationStatus}
                        </div>
                      </div>
                      <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400 tabular-nums shrink-0">
                        {hack.eventDate}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Right Sidebar Column */}
            <div className="lg:col-span-4 space-y-6">
              {/* Social & Professional Links */}
              <section className="rounded-3xl bg-white dark:bg-[#14161B] border border-zinc-200/90 dark:border-zinc-800 p-6">
                <div className="flex items-center gap-2.5 mb-4">
                  <Link2 className="w-4 h-4 text-[#0066CC] dark:text-[#6BB5FF]" />
                  <h2 className="font-display text-base font-semibold text-zinc-950 dark:text-white">
                    Social & Developer Profiles
                  </h2>
                </div>

                {socialLinks.length > 0 ? (
                  <div className="space-y-2.5">
                    {socialLinks.map((link) => (
                      <a
                        key={link.label}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-2 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200/60 dark:border-zinc-800 transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                            {link.label}
                          </div>
                          <div className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                            {link.url.replace(/^https?:\/\//i, '')}
                          </div>
                        </div>
                        <ExternalLink className="w-3.5 h-3.5 text-[#0066CC] dark:text-[#6BB5FF] shrink-0" />
                      </a>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    No social links added yet. Click Edit Profile to add LinkedIn, GitHub, Portfolio, or LeetCode links.
                  </p>
                )}
              </section>

              {/* Enrolled Subjects */}
              <section className="rounded-3xl bg-white dark:bg-[#14161B] border border-zinc-200/90 dark:border-zinc-800 p-6">
                <div className="flex items-center gap-2.5 mb-4">
                  <BookOpen className="w-4 h-4 text-[#0066CC] dark:text-[#6BB5FF]" />
                  <h2 className="font-display text-base font-semibold text-zinc-950 dark:text-white">
                    Active Academic Subjects
                  </h2>
                </div>

                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => onNavigate('subjects', 'data-science')}
                    className="w-full text-left p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200/60 dark:border-zinc-800 flex items-center justify-between transition-colors cursor-pointer"
                  >
                    <div>
                      <div className="text-sm font-semibold text-zinc-950 dark:text-white">
                        Data Science
                      </div>
                      <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                        5 Modules · 16 Topics · 10 Labs
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-zinc-400" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate('subjects', 'cloud-computing')}
                    className="w-full text-left p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200/60 dark:border-zinc-800 flex items-center justify-between transition-colors cursor-pointer"
                  >
                    <div>
                      <div className="text-sm font-semibold text-zinc-950 dark:text-white">
                        Cloud Computing
                      </div>
                      <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                        5 Modules · 45 Periods · 20 Topics
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-zinc-400" />
                  </button>
                </div>
              </section>

              {/* Institutional Affiliation */}
              <section className="rounded-3xl bg-white dark:bg-[#14161B] border border-zinc-200/90 dark:border-zinc-800 p-6">
                <div className="flex items-start gap-3 text-xs">
                  <Building2 className="w-4 h-4 text-[#0066CC] dark:text-[#6BB5FF] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-zinc-950 dark:text-white">
                      {profile.university}
                    </div>
                    <div className="text-zinc-500 dark:text-zinc-400 mt-0.5 leading-relaxed">
                      {profile.department} · Sree Sainath Nagar, Tirupati – 517102, Andhra Pradesh
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
