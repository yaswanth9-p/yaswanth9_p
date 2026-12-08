import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  BookOpen,
  Briefcase,
  Building2,
  ExternalLink,
  FileText,
  GraduationCap,
  Link2,
  Lock,
  Mail,
  Pencil,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  FacultyAchievementItem,
  FacultyExperienceItem,
  FacultyPublication,
  FacultyQualification,
} from '../db/schema.ts';
import type { FacultyProfile, ResourceRecord } from '../types.ts';
import { MbuLogoMark } from './Navbar.tsx';

interface FacultyPortfolioSectionProps {
  faculty: FacultyProfile;
  resources: ResourceRecord[];
  canEditFaculty: boolean;
  isSignedIn: boolean;
  onBack: () => void;
  onOpenResource: (resource: ResourceRecord) => void;
  onSaveFaculty: (id: number, updates: Partial<FacultyProfile>) => Promise<boolean>;
  onUploadFacultyPhoto: (dataUrl: string) => Promise<string | null>;
  onCreateResource: (payload: Record<string, unknown>) => Promise<boolean>;
  onRequestSignIn: (message: string) => void;
}

function splitLinesOrComma(value: string): string[] {
  return value
    .split(/\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function safeExternalHref(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '#';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^10\.\d{4,9}\//.test(trimmed)) return `https://doi.org/${trimmed}`;
  return `https://${trimmed}`;
}

export function FacultyPortfolioSection({
  faculty,
  resources,
  canEditFaculty,
  isSignedIn,
  onBack,
  onOpenResource,
  onSaveFaculty,
  onUploadFacultyPhoto,
  onCreateResource,
  onRequestSignIn,
}: FacultyPortfolioSectionProps) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [resourceModalOpen, setResourceModalOpen] = useState(false);
  const [creatingResource, setCreatingResource] = useState(false);

  const [form, setForm] = useState<FacultyProfile>(faculty);
  const [teachingInterestsText, setTeachingInterestsText] = useState('');
  const [subjectsTaughtText, setSubjectsTaughtText] = useState('');
  const [coursesHandledText, setCoursesHandledText] = useState('');
  const [responsibilitiesText, setResponsibilitiesText] = useState('');
  const [methodologiesText, setMethodologiesText] = useState('');
  const [researchInterestsText, setResearchInterestsText] = useState('');

  const [newResource, setNewResource] = useState({
    title: '',
    description: '',
    resourceType: 'PDF',
    subjectSlug: 'data-science',
    topic: 'Course Notes',
    url: '',
  });

  useEffect(() => {
    setForm(faculty);
    setTeachingInterestsText((faculty.teachingInterestsJson || []).join(', '));
    setSubjectsTaughtText((faculty.subjectsTaughtJson || []).join(', '));
    setCoursesHandledText((faculty.coursesHandledJson || []).join('\n'));
    setResponsibilitiesText((faculty.academicResponsibilitiesJson || []).join('\n'));
    setMethodologiesText((faculty.teachingMethodologiesJson || []).join('\n'));
    setResearchInterestsText((faculty.researchInterestsJson || []).join(', '));
  }, [faculty, editing]);

  const facultyResources = useMemo(() => {
    const targetName = faculty.name.toLowerCase();
    const lastToken = targetName.split(/\s+/).filter((p) => p.length > 2).pop() || '';
    return resources.filter((r) => {
      const author = (r.author || '').toLowerCase();
      if (!author) return false;
      return author.includes(targetName) || (lastToken ? author.includes(lastToken) : false);
    });
  }, [resources, faculty.name]);

  const professionalLinks = useMemo(() => {
    const links: Array<{ label: string; value: string; href: string; isEmail?: boolean }> = [];
    if (faculty.officialEmail?.trim()) {
      links.push({
        label: 'Official Email',
        value: faculty.officialEmail.trim(),
        href: `mailto:${faculty.officialEmail.trim()}`,
        isEmail: true,
      });
    }
    if (faculty.linkedinUrl?.trim()) {
      links.push({
        label: 'LinkedIn',
        value: faculty.linkedinUrl.trim().replace(/^https?:\/\//i, ''),
        href: safeExternalHref(faculty.linkedinUrl),
      });
    }
    if (faculty.googleScholarUrl?.trim()) {
      links.push({
        label: 'Google Scholar',
        value: faculty.googleScholarUrl.trim().replace(/^https?:\/\//i, ''),
        href: safeExternalHref(faculty.googleScholarUrl),
      });
    }
    if (faculty.researchGateUrl?.trim()) {
      links.push({
        label: 'ResearchGate',
        value: faculty.researchGateUrl.trim().replace(/^https?:\/\//i, ''),
        href: safeExternalHref(faculty.researchGateUrl),
      });
    }
    if (faculty.otherProfileUrl?.trim()) {
      const cleaned = faculty.otherProfileUrl.trim().replace(/^https?:\/\//i, '').replace(/\/$/, '');
      links.push({
        label: 'Official Portfolio Website',
        value: cleaned,
        href: safeExternalHref(faculty.otherProfileUrl),
      });
    }
    return links;
  }, [faculty]);

  const handlePhotoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result === 'string') {
        setUploadingPhoto(true);
        const uploadedUrl = await onUploadFacultyPhoto(reader.result);
        setUploadingPhoto(false);
        if (uploadedUrl) {
          setForm((prev) => ({ ...prev, avatarUrl: uploadedUrl }));
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload: Partial<FacultyProfile> = {
      ...form,
      teachingInterestsJson: splitLinesOrComma(teachingInterestsText),
      subjectsTaughtJson: splitLinesOrComma(subjectsTaughtText),
      coursesHandledJson: coursesHandledText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      academicResponsibilitiesJson: responsibilitiesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      teachingMethodologiesJson: methodologiesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      researchInterestsJson: splitLinesOrComma(researchInterestsText),
    };
    const ok = await onSaveFaculty(faculty.id, payload);
    setSaving(false);
    if (ok) {
      setEditing(false);
    }
  };

  const handleAddResourceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newResource.title.trim() || !newResource.url.trim()) return;
    setCreatingResource(true);
    const ok = await onCreateResource({
      title: newResource.title.trim(),
      description: newResource.description.trim(),
      resourceType: newResource.resourceType,
      section: 'subjects',
      subjectSlug: newResource.subjectSlug,
      topic: newResource.topic.trim() || 'Faculty Materials',
      subtopic: faculty.department,
      tagsJson: [faculty.course, 'Faculty Resource'],
      url: newResource.url.trim(),
      author: faculty.name,
    });
    setCreatingResource(false);
    if (ok) {
      setNewResource({
        title: '',
        description: '',
        resourceType: 'PDF',
        subjectSlug: 'data-science',
        topic: 'Course Notes',
        url: '',
      });
      setResourceModalOpen(false);
    }
  };

  const updateQualification = (idx: number, patch: Partial<FacultyQualification>) => {
    setForm((prev) => ({
      ...prev,
      qualificationsJson: prev.qualificationsJson.map((item, i) =>
        i === idx ? { ...item, ...patch } : item
      ),
    }));
  };

  const updatePublication = (idx: number, patch: Partial<FacultyPublication>) => {
    setForm((prev) => ({
      ...prev,
      publicationsJson: prev.publicationsJson.map((item, i) =>
        i === idx ? { ...item, ...patch } : item
      ),
    }));
  };

  const updateExperience = (idx: number, patch: Partial<FacultyExperienceItem>) => {
    setForm((prev) => ({
      ...prev,
      experienceJson: prev.experienceJson.map((item, i) =>
        i === idx ? { ...item, ...patch } : item
      ),
    }));
  };

  const updateAchievement = (idx: number, patch: Partial<FacultyAchievementItem>) => {
    setForm((prev) => ({
      ...prev,
      achievementsJson: prev.achievementsJson.map((item, i) =>
        i === idx ? { ...item, ...patch } : item
      ),
    }));
  };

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
            Faculty Portfolio
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          {canEditFaculty ? (
            !editing ? (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="px-4 py-2 rounded-xl bg-[#0066CC] hover:bg-[#0052A3] text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit Portfolio</span>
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
            )
          ) : !isSignedIn ? (
            <button
              type="button"
              onClick={() =>
                onRequestSignIn(
                  'Sign in with an authorized faculty or administrator Google account to edit this faculty portfolio.'
                )
              }
              className="px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#14161B] hover:bg-zinc-50 dark:hover:bg-zinc-800/80 text-xs font-medium text-zinc-700 dark:text-zinc-300 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 text-zinc-500" />
              <span>Faculty Sign-In to Edit</span>
            </button>
          ) : (
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              Verified Faculty Record · View Only
            </span>
          )}
        </div>
      </div>

      {editing ? (
        /* ==================== STRUCTURED EDIT PORTFOLIO FORM ==================== */
        <form onSubmit={handleSave} className="space-y-6">
          {/* Edit Card A: Core Identity & Portrait */}
          <section className="rounded-3xl bg-white dark:bg-[#14161B] border border-zinc-200/90 dark:border-zinc-800 p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
                  Edit Faculty Portfolio
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Update verified faculty details, academic credentials, teaching portfolio, publications, and official links.
                </p>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-xl bg-[#0066CC] hover:bg-[#0052A3] disabled:opacity-60 text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </div>

            {/* Portrait Upload */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-5 p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-zinc-800">
              <img
                src={form.avatarUrl}
                alt={form.name}
                referrerPolicy="no-referrer"
                className="w-24 h-24 rounded-2xl object-cover object-top border border-zinc-200 dark:border-zinc-700 shrink-0"
              />
              <div>
                <div className="text-sm font-medium text-zinc-900 dark:text-white">
                  Faculty Photograph
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Upload a crisp JPG, PNG, or WebP portrait (max 5 MB).
                </p>
                <label className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingPhoto ? 'Uploading...' : 'Upload New Photo'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handlePhotoFile}
                    disabled={uploadingPhoto}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                  Designation
                </label>
                <input
                  type="text"
                  value={form.designation}
                  onChange={(e) => setForm({ ...form, designation: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                  Department
                </label>
                <input
                  type="text"
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                  University
                </label>
                <input
                  type="text"
                  value={form.university}
                  onChange={(e) => setForm({ ...form, university: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                  Primary Course
                </label>
                <input
                  type="text"
                  value={form.course}
                  onChange={(e) => setForm({ ...form, course: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                  Office Hours (Optional)
                </label>
                <input
                  type="text"
                  value={form.officeHours}
                  placeholder="Leave blank if not published"
                  onChange={(e) => setForm({ ...form, officeHours: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                Professional Introduction
              </label>
              <textarea
                rows={3}
                value={form.introduction}
                onChange={(e) => setForm({ ...form, introduction: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                  Areas of Teaching Interest (comma-separated)
                </label>
                <input
                  type="text"
                  value={teachingInterestsText}
                  onChange={(e) => setTeachingInterestsText(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                  Subjects Taught (comma-separated)
                </label>
                <input
                  type="text"
                  value={subjectsTaughtText}
                  onChange={(e) => setSubjectsTaughtText(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white"
                />
              </div>
            </div>
          </section>

          {/* Edit Card B: Academic Qualifications */}
          <section className="rounded-3xl bg-white dark:bg-[#14161B] border border-zinc-200/90 dark:border-zinc-800 p-6 sm:p-8 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-zinc-950 dark:text-white">
                Academic Qualifications
              </h3>
              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    qualificationsJson: [
                      ...prev.qualificationsJson,
                      { degree: '', institution: '', specialization: '', year: '' },
                    ],
                  }))
                }
                className="px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Qualification</span>
              </button>
            </div>

            {form.qualificationsJson.length === 0 ? (
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                No qualifications added yet. Click &ldquo;Add Qualification&rdquo; to enter verified academic degrees.
              </p>
            ) : (
              <div className="space-y-3">
                {form.qualificationsJson.map((q, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-zinc-800"
                  >
                    <input
                      type="text"
                      placeholder="Degree (e.g., M.Tech, Ph.D.)"
                      value={q.degree}
                      onChange={(e) => updateQualification(idx, { degree: e.target.value })}
                      className="sm:col-span-3 px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs text-zinc-900 dark:text-white"
                    />
                    <input
                      type="text"
                      placeholder="Institution / University"
                      value={q.institution}
                      onChange={(e) => updateQualification(idx, { institution: e.target.value })}
                      className="sm:col-span-4 px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs text-zinc-900 dark:text-white"
                    />
                    <input
                      type="text"
                      placeholder="Specialization"
                      value={q.specialization}
                      onChange={(e) => updateQualification(idx, { specialization: e.target.value })}
                      className="sm:col-span-3 px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs text-zinc-900 dark:text-white"
                    />
                    <div className="sm:col-span-2 flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="Year"
                        value={q.year}
                        onChange={(e) => updateQualification(idx, { year: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs text-zinc-900 dark:text-white"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            qualificationsJson: prev.qualificationsJson.filter((_, i) => i !== idx),
                          }))
                        }
                        aria-label="Remove qualification"
                        className="p-2 text-zinc-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Edit Card C: Teaching Portfolio Details */}
          <section className="rounded-3xl bg-white dark:bg-[#14161B] border border-zinc-200/90 dark:border-zinc-800 p-6 sm:p-8 space-y-4">
            <h3 className="font-display text-base font-semibold text-zinc-950 dark:text-white">
              Teaching Portfolio Details
            </h3>
            <div>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                Teaching Experience Summary (Optional)
              </label>
              <textarea
                rows={2}
                value={form.teachingExperienceSummary}
                placeholder="Verified summary of teaching experience"
                onChange={(e) => setForm({ ...form, teachingExperienceSummary: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                  Courses Handled (one per line)
                </label>
                <textarea
                  rows={4}
                  value={coursesHandledText}
                  onChange={(e) => setCoursesHandledText(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-xs text-zinc-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                  Academic Responsibilities (one per line)
                </label>
                <textarea
                  rows={4}
                  value={responsibilitiesText}
                  onChange={(e) => setResponsibilitiesText(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-xs text-zinc-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                  Teaching Methodologies (one per line)
                </label>
                <textarea
                  rows={4}
                  value={methodologiesText}
                  onChange={(e) => setMethodologiesText(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-xs text-zinc-900 dark:text-white"
                />
              </div>
            </div>
          </section>

          {/* Edit Card D: Research & Publications */}
          <section className="rounded-3xl bg-white dark:bg-[#14161B] border border-zinc-200/90 dark:border-zinc-800 p-6 sm:p-8 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-zinc-950 dark:text-white">
                Research & Publications
              </h3>
              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    publicationsJson: [
                      ...prev.publicationsJson,
                      {
                        title: '',
                        authors: faculty.name,
                        venue: '',
                        date: '',
                        type: 'Journal Paper',
                        doiOrLink: '',
                      },
                    ],
                  }))
                }
                className="px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Publication</span>
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                Research Interests (comma-separated)
              </label>
              <input
                type="text"
                value={researchInterestsText}
                placeholder="Enter verified research areas"
                onChange={(e) => setResearchInterestsText(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white"
              />
            </div>

            {form.publicationsJson.length > 0 && (
              <div className="space-y-3">
                {form.publicationsJson.map((pub, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-zinc-800 space-y-3"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                      <input
                        type="text"
                        placeholder="Publication Title"
                        value={pub.title}
                        onChange={(e) => updatePublication(idx, { title: e.target.value })}
                        className="sm:col-span-7 px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs text-zinc-900 dark:text-white"
                      />
                      <select
                        value={pub.type}
                        onChange={(e) =>
                          updatePublication(idx, {
                            type: e.target.value as FacultyPublication['type'],
                          })
                        }
                        className="sm:col-span-3 px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs text-zinc-900 dark:text-white"
                      >
                        <option value="Journal Paper">Journal Paper</option>
                        <option value="Research Article">Research Article</option>
                        <option value="Conference">Conference</option>
                        <option value="Book">Book</option>
                        <option value="Research Project">Research Project</option>
                      </select>
                      <div className="sm:col-span-2 flex items-center gap-2">
                        <input
                          type="text"
                          placeholder="Year / Date"
                          value={pub.date}
                          onChange={(e) => updatePublication(idx, { date: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs text-zinc-900 dark:text-white"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              publicationsJson: prev.publicationsJson.filter((_, i) => i !== idx),
                            }))
                          }
                          aria-label="Remove publication"
                          className="p-2 text-zinc-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        placeholder="Authors"
                        value={pub.authors}
                        onChange={(e) => updatePublication(idx, { authors: e.target.value })}
                        className="px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs text-zinc-900 dark:text-white"
                      />
                      <input
                        type="text"
                        placeholder="Journal / Conference / Publisher"
                        value={pub.venue}
                        onChange={(e) => updatePublication(idx, { venue: e.target.value })}
                        className="px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs text-zinc-900 dark:text-white"
                      />
                      <input
                        type="text"
                        placeholder="DOI or External URL"
                        value={pub.doiOrLink}
                        onChange={(e) => updatePublication(idx, { doiOrLink: e.target.value })}
                        className="px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs text-zinc-900 dark:text-white"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Edit Card E: Professional Experience */}
          <section className="rounded-3xl bg-white dark:bg-[#14161B] border border-zinc-200/90 dark:border-zinc-800 p-6 sm:p-8 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-zinc-950 dark:text-white">
                Professional Experience
              </h3>
              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    experienceJson: [
                      ...prev.experienceJson,
                      {
                        role: '',
                        institution: '',
                        period: '',
                        category: 'Teaching',
                        responsibilities: '',
                      },
                    ],
                  }))
                }
                className="px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Experience</span>
              </button>
            </div>

            {form.experienceJson.map((exp, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-zinc-800 space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <input
                    type="text"
                    placeholder="Role / Title"
                    value={exp.role}
                    onChange={(e) => updateExperience(idx, { role: e.target.value })}
                    className="sm:col-span-4 px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs text-zinc-900 dark:text-white"
                  />
                  <input
                    type="text"
                    placeholder="Institution / Organization"
                    value={exp.institution}
                    onChange={(e) => updateExperience(idx, { institution: e.target.value })}
                    className="sm:col-span-4 px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs text-zinc-900 dark:text-white"
                  />
                  <input
                    type="text"
                    placeholder="Period (e.g., 2022 – Present)"
                    value={exp.period}
                    onChange={(e) => updateExperience(idx, { period: e.target.value })}
                    className="sm:col-span-2 px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs text-zinc-900 dark:text-white"
                  />
                  <div className="sm:col-span-2 flex items-center gap-2">
                    <select
                      value={exp.category}
                      onChange={(e) =>
                        updateExperience(idx, {
                          category: e.target.value as FacultyExperienceItem['category'],
                        })
                      }
                      className="w-full px-2.5 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs text-zinc-900 dark:text-white"
                    >
                      <option value="Teaching">Teaching</option>
                      <option value="Industry">Industry</option>
                      <option value="Administrative">Administrative</option>
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          experienceJson: prev.experienceJson.filter((_, i) => i !== idx),
                        }))
                      }
                      aria-label="Remove experience"
                      className="p-2 text-zinc-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <textarea
                  rows={2}
                  placeholder="Key responsibilities (optional)"
                  value={exp.responsibilities}
                  onChange={(e) => updateExperience(idx, { responsibilities: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs text-zinc-900 dark:text-white"
                />
              </div>
            ))}
          </section>

          {/* Edit Card F: Achievements & Certifications */}
          <section className="rounded-3xl bg-white dark:bg-[#14161B] border border-zinc-200/90 dark:border-zinc-800 p-6 sm:p-8 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-zinc-950 dark:text-white">
                Achievements, Certifications & FDPs
              </h3>
              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    achievementsJson: [
                      ...prev.achievementsJson,
                      { title: '', issuer: '', year: '', category: 'Certification' },
                    ],
                  }))
                }
                className="px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Record</span>
              </button>
            </div>

            {form.achievementsJson.map((ach, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-zinc-800"
              >
                <input
                  type="text"
                  placeholder="Title / Recognition"
                  value={ach.title}
                  onChange={(e) => updateAchievement(idx, { title: e.target.value })}
                  className="sm:col-span-5 px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs text-zinc-900 dark:text-white"
                />
                <input
                  type="text"
                  placeholder="Issuing Body / Host"
                  value={ach.issuer}
                  onChange={(e) => updateAchievement(idx, { issuer: e.target.value })}
                  className="sm:col-span-3 px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs text-zinc-900 dark:text-white"
                />
                <select
                  value={ach.category}
                  onChange={(e) =>
                    updateAchievement(idx, {
                      category: e.target.value as FacultyAchievementItem['category'],
                    })
                  }
                  className="sm:col-span-2 px-2.5 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs text-zinc-900 dark:text-white"
                >
                  <option value="Award">Award</option>
                  <option value="Certification">Certification</option>
                  <option value="Workshop">Workshop</option>
                  <option value="FDP">FDP</option>
                  <option value="Achievement">Achievement</option>
                </select>
                <div className="sm:col-span-2 flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Year"
                    value={ach.year}
                    onChange={(e) => updateAchievement(idx, { year: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs text-zinc-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        achievementsJson: prev.achievementsJson.filter((_, i) => i !== idx),
                      }))
                    }
                    aria-label="Remove achievement"
                    className="p-2 text-zinc-400 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </section>

          {/* Edit Card H: Contact & Professional Links */}
          <section className="rounded-3xl bg-white dark:bg-[#14161B] border border-zinc-200/90 dark:border-zinc-800 p-6 sm:p-8 space-y-4">
            <h3 className="font-display text-base font-semibold text-zinc-950 dark:text-white">
              Official Contact & Academic Links
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Only populated links will appear on the published portfolio. Leave unverified fields blank.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                  Official Email
                </label>
                <input
                  type="email"
                  value={form.officialEmail}
                  onChange={(e) => setForm({ ...form, officialEmail: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                  LinkedIn Profile URL
                </label>
                <input
                  type="text"
                  value={form.linkedinUrl}
                  onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                  Google Scholar URL
                </label>
                <input
                  type="text"
                  value={form.googleScholarUrl}
                  onChange={(e) => setForm({ ...form, googleScholarUrl: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                  ResearchGate URL
                </label>
                <input
                  type="text"
                  value={form.researchGateUrl}
                  onChange={(e) => setForm({ ...form, researchGateUrl: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                  Other Official Academic Profile URL
                </label>
                <input
                  type="text"
                  value={form.otherProfileUrl}
                  onChange={(e) => setForm({ ...form, otherProfileUrl: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-zinc-100 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-700 dark:text-zinc-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-[#0066CC] hover:bg-[#0052A3] disabled:opacity-60 text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? 'Saving Portfolio...' : 'Save Portfolio'}</span>
              </button>
            </div>
          </section>
        </form>
      ) : (
        /* ==================== PUBLISHED ACADEMIC FACULTY PORTFOLIO ==================== */
        <div className="space-y-8">
          {/* Section A: Faculty Introduction Hero */}
          <section className="rounded-3xl bg-white dark:bg-[#14161B] border border-zinc-200/90 dark:border-zinc-800 p-6 sm:p-10 shadow-sm">
            <div className="flex flex-col md:flex-row items-start gap-8">
              <div className="shrink-0">
                <img
                  src={faculty.avatarUrl}
                  alt={faculty.name}
                  referrerPolicy="no-referrer"
                  className="w-36 h-36 sm:w-44 sm:h-44 rounded-3xl object-cover object-top border border-zinc-200 dark:border-zinc-700 shadow-md"
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-3">
                  <MbuLogoMark className="h-9 w-9" padding="p-0.5" />
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">
                    <span className="font-semibold text-zinc-900 dark:text-zinc-200">
                      {faculty.university}
                    </span>{' '}
                    · Department of {faculty.department}
                  </div>
                </div>

                <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                  {faculty.name}
                </h1>

                <p className="mt-2 text-base font-medium text-[#0066CC] dark:text-[#6BB5FF]">
                  {faculty.designation} · Department of {faculty.department}
                </p>

                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  Course: <span className="text-zinc-800 dark:text-zinc-200 font-medium">{faculty.course}</span>
                  {faculty.officeHours?.trim() ? ` · Office Hours: ${faculty.officeHours}` : ''}
                </p>

                {faculty.introduction?.trim() && (
                  <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-300 max-w-3xl">
                    {faculty.introduction}
                  </p>
                )}

                {faculty.teachingInterestsJson.length > 0 && (
                  <div className="mt-5 pt-4 border-t border-zinc-100 dark:border-zinc-800/80 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-xs">
                    <span className="font-semibold uppercase tracking-[0.06em] text-zinc-400 dark:text-zinc-500">
                      Areas of Teaching Interest:
                    </span>
                    <span className="text-zinc-800 dark:text-zinc-200 font-medium">
                      {faculty.teachingInterestsJson.join(' · ')}
                    </span>
                  </div>
                )}

                {faculty.otherProfileUrl?.trim() && (
                  <div className="mt-4 flex flex-wrap items-center gap-4 text-xs">
                    <a
                      href={safeExternalHref(faculty.otherProfileUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-semibold text-[#0066CC] dark:text-[#6BB5FF] hover:underline"
                    >
                      <span>Visit Official Portfolio ({faculty.otherProfileUrl.replace(/^https?:\/\//i, '').replace(/\/$/, '')})</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    {faculty.googleScholarUrl?.trim() && (
                      <a
                        href={safeExternalHref(faculty.googleScholarUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-zinc-600 dark:text-zinc-300 hover:text-[#0066CC] dark:hover:text-[#6BB5FF]"
                      >
                        <span>Google Scholar</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    {faculty.researchGateUrl?.trim() && (
                      <a
                        href={safeExternalHref(faculty.researchGateUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-zinc-600 dark:text-zinc-300 hover:text-[#0066CC] dark:hover:text-[#6BB5FF]"
                      >
                        <span>ResearchGate</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Main Structured Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left / Primary Academic Column */}
            <div className="lg:col-span-8 space-y-6">
              {/* Section C: Teaching Portfolio */}
              <section className="rounded-3xl bg-white dark:bg-[#14161B] border border-zinc-200/90 dark:border-zinc-800 p-6 sm:p-7">
                <div className="flex items-center gap-2.5 mb-5">
                  <BookOpen className="w-4 h-4 text-[#0066CC] dark:text-[#6BB5FF]" />
                  <h2 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
                    Teaching Portfolio
                  </h2>
                </div>

                {faculty.teachingExperienceSummary?.trim() && (
                  <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed mb-5">
                    {faculty.teachingExperienceSummary}
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/70 dark:border-zinc-800">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-zinc-500 dark:text-zinc-400">
                      Subjects Taught
                    </div>
                    {faculty.subjectsTaughtJson.length > 0 ? (
                      <ul className="mt-2.5 space-y-1.5 text-sm text-zinc-800 dark:text-zinc-200">
                        {faculty.subjectsTaughtJson.map((sub, i) => (
                          <li key={i} className="font-medium">
                            {sub}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
                        {faculty.course}
                      </p>
                    )}
                  </div>

                  <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/70 dark:border-zinc-800">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-zinc-500 dark:text-zinc-400">
                      Courses Handled
                    </div>
                    {faculty.coursesHandledJson.length > 0 ? (
                      <ul className="mt-2.5 space-y-1.5 text-sm text-zinc-800 dark:text-zinc-200">
                        {faculty.coursesHandledJson.map((course, i) => (
                          <li key={i} className="font-medium">
                            {course}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
                        {faculty.course} · {faculty.university}
                      </p>
                    )}
                  </div>
                </div>

                {(faculty.academicResponsibilitiesJson.length > 0 ||
                  faculty.teachingMethodologiesJson.length > 0) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-5 pt-5 border-t border-zinc-100 dark:border-zinc-800/80">
                    {faculty.academicResponsibilitiesJson.length > 0 && (
                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-[0.06em] text-zinc-500 dark:text-zinc-400 mb-2">
                          Academic Responsibilities
                        </h3>
                        <ul className="space-y-1.5 text-sm text-zinc-700 dark:text-zinc-300 list-disc pl-4">
                          {faculty.academicResponsibilitiesJson.map((item, i) => (
                            <li key={i}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {faculty.teachingMethodologiesJson.length > 0 && (
                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-[0.06em] text-zinc-500 dark:text-zinc-400 mb-2">
                          Teaching Methodologies
                        </h3>
                        <ul className="space-y-1.5 text-sm text-zinc-700 dark:text-zinc-300 list-disc pl-4">
                          {faculty.teachingMethodologiesJson.map((item, i) => (
                            <li key={i}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </section>

              {/* Section D: Research & Publications */}
              <section className="rounded-3xl bg-white dark:bg-[#14161B] border border-zinc-200/90 dark:border-zinc-800 p-6 sm:p-7">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2.5">
                    <FileText className="w-4 h-4 text-[#0066CC] dark:text-[#6BB5FF]" />
                    <h2 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
                      Research & Publications
                    </h2>
                  </div>
                  {faculty.publicationsJson.length > 0 && (
                    <span className="text-xs font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                      {faculty.publicationsJson.length}{' '}
                      {faculty.publicationsJson.length === 1 ? 'record' : 'records'}
                    </span>
                  )}
                </div>

                {faculty.researchInterestsJson.length > 0 && (
                  <div className="mb-5 text-xs text-zinc-600 dark:text-zinc-300">
                    <span className="font-semibold uppercase tracking-[0.06em] text-zinc-400 dark:text-zinc-500 mr-2">
                      Research Interests:
                    </span>
                    <span className="font-medium text-zinc-800 dark:text-zinc-200">
                      {faculty.researchInterestsJson.join(' · ')}
                    </span>
                  </div>
                )}

                {faculty.publicationsJson.length > 0 ? (
                  <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                    {faculty.publicationsJson.map((pub, idx) => (
                      <article key={idx} className="py-4 first:pt-0 last:pb-0">
                        <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#0066CC] dark:text-[#6BB5FF]">
                          {pub.type}
                          {pub.date ? ` · ${pub.date}` : ''}
                        </div>
                        <h3 className="mt-1 text-sm font-semibold text-zinc-950 dark:text-white leading-snug">
                          {pub.title}
                        </h3>
                        {pub.authors && (
                          <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                            {pub.authors}
                          </p>
                        )}
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
                          {pub.venue && <span>{pub.venue}</span>}
                          {pub.doiOrLink && (
                            <a
                              href={safeExternalHref(pub.doiOrLink)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-medium text-[#0066CC] dark:text-[#6BB5FF] hover:underline"
                            >
                              <span>DOI / External Link</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    No verified publications or research entries have been added yet.
                    {canEditFaculty
                      ? ' Use Edit Portfolio to add journal papers, conference articles, or research projects.'
                      : ''}
                  </p>
                )}
              </section>

              {/* Section E: Professional Experience */}
              <section className="rounded-3xl bg-white dark:bg-[#14161B] border border-zinc-200/90 dark:border-zinc-800 p-6 sm:p-7">
                <div className="flex items-center gap-2.5 mb-4">
                  <Briefcase className="w-4 h-4 text-[#0066CC] dark:text-[#6BB5FF]" />
                  <h2 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
                    Professional Experience
                  </h2>
                </div>

                {faculty.experienceJson.length > 0 ? (
                  <div className="space-y-5">
                    {faculty.experienceJson.map((exp, idx) => (
                      <div
                        key={idx}
                        className="relative pl-5 border-l border-zinc-200 dark:border-zinc-800"
                      >
                        <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-zinc-500 dark:text-zinc-400">
                          {exp.category}
                          {exp.period ? ` · ${exp.period}` : ''}
                        </div>
                        <div className="mt-0.5 text-sm font-semibold text-zinc-950 dark:text-white">
                          {exp.role}
                        </div>
                        {exp.institution && (
                          <div className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
                            {exp.institution}
                          </div>
                        )}
                        {exp.responsibilities && (
                          <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
                            {exp.responsibilities}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-sm text-zinc-600 dark:text-zinc-300">
                    <div className="font-medium text-zinc-950 dark:text-white">
                      {faculty.designation}, Department of {faculty.department}
                    </div>
                    <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                      {faculty.university}
                    </div>
                    {canEditFaculty && (
                      <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
                        Additional teaching, industry, or administrative history can be added via Edit Portfolio.
                      </p>
                    )}
                  </div>
                )}
              </section>

              {/* Section G: Academic Resources Authored by Faculty */}
              <section className="rounded-3xl bg-white dark:bg-[#14161B] border border-zinc-200/90 dark:border-zinc-800 p-6 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
                      Academic Resources
                    </h2>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                      Course materials, lab workbooks, and study guides linked from the centralized digital library.
                    </p>
                  </div>
                  {canEditFaculty && (
                    <button
                      type="button"
                      onClick={() => setResourceModalOpen(true)}
                      className="px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-medium text-zinc-800 dark:text-zinc-200 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Teaching Resource</span>
                    </button>
                  )}
                </div>

                {facultyResources.length > 0 ? (
                  <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                    {facultyResources.map((res) => (
                      <div
                        key={res.id}
                        className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-zinc-950 dark:text-white">
                            {res.title}
                          </div>
                          <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                            {res.resourceType} · {res.topic}
                            {res.viewCount > 0 ? ` · ${res.viewCount} views` : ''}
                          </div>
                          {res.description && (
                            <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 line-clamp-2">
                              {res.description}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => onOpenResource(res)}
                          className="shrink-0 px-3.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:border-[#0066CC]/50 text-xs font-medium text-[#0066CC] dark:text-[#6BB5FF] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <span>Open</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    No teaching resources are currently linked under {faculty.name}.
                  </p>
                )}
              </section>
            </div>

            {/* Right Sidebar Column: Qualifications, Achievements, Contact & Affiliation */}
            <div className="lg:col-span-4 space-y-6">
              {/* Section B: Academic Qualifications */}
              <section className="rounded-3xl bg-white dark:bg-[#14161B] border border-zinc-200/90 dark:border-zinc-800 p-6">
                <div className="flex items-center gap-2.5 mb-4">
                  <GraduationCap className="w-4 h-4 text-[#0066CC] dark:text-[#6BB5FF]" />
                  <h2 className="font-display text-base font-semibold text-zinc-950 dark:text-white">
                    Academic Qualifications
                  </h2>
                </div>

                {faculty.qualificationsJson.length > 0 ? (
                  <div className="space-y-4">
                    {faculty.qualificationsJson.map((q, idx) => (
                      <div
                        key={idx}
                        className="pb-3.5 border-b border-zinc-100 dark:border-zinc-800/80 last:border-0 last:pb-0"
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-sm font-semibold text-zinc-950 dark:text-white">
                            {q.degree}
                          </span>
                          {q.year && (
                            <span className="text-xs font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                              {q.year}
                            </span>
                          )}
                        </div>
                        {q.specialization && (
                          <div className="text-xs text-zinc-700 dark:text-zinc-300 mt-0.5">
                            {q.specialization}
                          </div>
                        )}
                        {q.institution && (
                          <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                            {q.institution}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                    No verified academic qualifications have been entered yet.
                  </p>
                )}
              </section>

              {/* Section F: Achievements & Certifications */}
              <section className="rounded-3xl bg-white dark:bg-[#14161B] border border-zinc-200/90 dark:border-zinc-800 p-6">
                <div className="flex items-center gap-2.5 mb-4">
                  <Award className="w-4 h-4 text-[#0066CC] dark:text-[#6BB5FF]" />
                  <h2 className="font-display text-base font-semibold text-zinc-950 dark:text-white">
                    Achievements & Certifications
                  </h2>
                </div>

                {faculty.achievementsJson.length > 0 ? (
                  <div className="space-y-3.5">
                    {faculty.achievementsJson.map((ach, idx) => (
                      <div
                        key={idx}
                        className="pb-3.5 border-b border-zinc-100 dark:border-zinc-800/80 last:border-0 last:pb-0"
                      >
                        <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-zinc-400 dark:text-zinc-500">
                          {ach.category}
                          {ach.year ? ` · ${ach.year}` : ''}
                        </div>
                        <div className="text-sm font-medium text-zinc-950 dark:text-white mt-0.5">
                          {ach.title}
                        </div>
                        {ach.issuer && (
                          <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                            {ach.issuer}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                    No verified awards, certifications, workshops, or FDPs have been added yet.
                  </p>
                )}
              </section>

              {/* Section H: Contact & Professional Links */}
              <section className="rounded-3xl bg-white dark:bg-[#14161B] border border-zinc-200/90 dark:border-zinc-800 p-6">
                <div className="flex items-center gap-2.5 mb-4">
                  <Link2 className="w-4 h-4 text-[#0066CC] dark:text-[#6BB5FF]" />
                  <h2 className="font-display text-base font-semibold text-zinc-950 dark:text-white">
                    Contact & Professional Links
                  </h2>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="flex items-start gap-2.5 text-zinc-600 dark:text-zinc-300">
                    <Building2 className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-medium text-zinc-900 dark:text-zinc-100">
                        Department of {faculty.department}
                      </div>
                      <div className="text-zinc-500 dark:text-zinc-400 mt-0.5">
                        {faculty.university}
                      </div>
                    </div>
                  </div>

                  {professionalLinks.length > 0 ? (
                    <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800/80 space-y-2.5">
                      {professionalLinks.map((item) => (
                        <a
                          key={item.label}
                          href={item.href}
                          target={item.isEmail ? undefined : '_blank'}
                          rel={item.isEmail ? undefined : 'noopener noreferrer'}
                          className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            {item.isEmail ? (
                              <Mail className="w-3.5 h-3.5 text-[#0066CC] dark:text-[#6BB5FF] shrink-0" />
                            ) : (
                              <ExternalLink className="w-3.5 h-3.5 text-[#0066CC] dark:text-[#6BB5FF] shrink-0" />
                            )}
                            <div className="min-w-0">
                              <div className="font-medium text-zinc-900 dark:text-zinc-100">
                                {item.label}
                              </div>
                              <div className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                                {item.value}
                              </div>
                            </div>
                          </div>
                          <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                        </a>
                      ))}
                    </div>
                  ) : (
                    <p className="pt-2 border-t border-zinc-100 dark:border-zinc-800/80 text-zinc-500 dark:text-zinc-400 leading-relaxed">
                      Official email and academic profile links will appear here once provided.
                    </p>
                  )}
                </div>
              </section>
            </div>
          </div>
        </div>
      )}

      {/* Add Teaching Resource Modal (Faculty / Admin only) */}
      {resourceModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-zinc-950/55 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Add Teaching Resource"
          onClick={() => setResourceModalOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#14161B] border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
              <div>
                <h3 className="font-display text-base font-semibold text-zinc-950 dark:text-white">
                  Add Teaching Resource
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Attributed to {faculty.name} in the centralized digital library
                </p>
              </div>
              <button
                type="button"
                onClick={() => setResourceModalOpen(false)}
                className="p-1.5 rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddResourceSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                  Resource Title
                </label>
                <input
                  type="text"
                  required
                  value={newResource.title}
                  onChange={(e) => setNewResource({ ...newResource, title: e.target.value })}
                  placeholder="e.g., Unit 3 Regression Lecture Notes"
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                    Type
                  </label>
                  <select
                    value={newResource.resourceType}
                    onChange={(e) =>
                      setNewResource({ ...newResource, resourceType: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white"
                  >
                    <option value="PDF">PDF</option>
                    <option value="Note">Lecture Note</option>
                    <option value="Dataset">Dataset</option>
                    <option value="Video">Video</option>
                    <option value="Link">External Link</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                    Subject
                  </label>
                  <select
                    value={newResource.subjectSlug}
                    onChange={(e) =>
                      setNewResource({ ...newResource, subjectSlug: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white"
                  >
                    <option value="data-science">Data Science</option>
                    <option value="cloud-computing">Cloud Computing</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                  Topic / Unit
                </label>
                <input
                  type="text"
                  value={newResource.topic}
                  onChange={(e) => setNewResource({ ...newResource, topic: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                  Resource URL
                </label>
                <input
                  type="url"
                  required
                  value={newResource.url}
                  onChange={(e) => setNewResource({ ...newResource, url: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                  Description (Optional)
                </label>
                <textarea
                  rows={2}
                  value={newResource.description}
                  onChange={(e) => setNewResource({ ...newResource, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-sm text-zinc-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setResourceModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-700 dark:text-zinc-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingResource}
                  className="px-4 py-2 rounded-xl bg-[#0066CC] hover:bg-[#0052A3] disabled:opacity-60 text-white text-xs font-medium cursor-pointer"
                >
                  {creatingResource ? 'Adding...' : 'Add Resource'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
