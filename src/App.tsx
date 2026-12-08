import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import { api } from './lib/api.ts';
import type {
  CurrentUserAccess,
  FacultyProfile,
  LibraryBootstrapData,
  NavSection,
  ResourceRecord,
  StudentProfile,
  SubjectSlug,
} from './types.ts';
import { MbuLogoMark, Navbar } from './components/Navbar.tsx';
import { HomeDashboard } from './components/HomeDashboard.tsx';
import { SubjectsSection } from './components/SubjectsSection.tsx';
import { HackathonSection } from './components/HackathonSection.tsx';
import { ProjectsSection } from './components/ProjectsSection.tsx';
import { SkillLearnSection } from './components/SkillLearnSection.tsx';
import { CareersSection } from './components/CareersSection.tsx';
import { FacultyPortfolioSection } from './components/FacultyPortfolioSection.tsx';
import { GlobalSearchModal } from './components/GlobalSearchModal.tsx';
import { ProfileModal } from './components/ProfileModal.tsx';
import { AuthPromptModal } from './components/AuthPromptModal.tsx';

function LibraryAppShell() {
  const { user, authReady } = useAuth();
  const [data, setData] = useState<LibraryBootstrapData | null>(null);
  const [userAccess, setUserAccess] = useState<CurrentUserAccess>({
    authenticated: false,
    role: 'guest',
    canEditFaculty: false,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeSection, setActiveSection] = useState<NavSection>('home');
  const [activeSubject, setActiveSubject] = useState<SubjectSlug>('data-science');
  const [searchOpen, setSearchOpen] = useState(false);

  const [authPrompt, setAuthPrompt] = useState<{ open: boolean; message: string }>({
    open: false,
    message: '',
  });
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window === 'undefined') return 'light';
    const stored = window.localStorage.getItem('mbu-library-theme');
    if (stored === 'dark' || stored === 'light') return stored;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    window.localStorage.setItem('mbu-library-theme', theme);
  }, [theme]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const showToast = useCallback((type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => {
      setToast((curr) => (curr?.text === text ? null : curr));
    }, 3200);
  }, []);

  const fetchBootstrap = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const payload = await api.bootstrap();
      setData(payload);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to load digital library data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authReady) return;
    let cancelled = false;
    (async () => {
      try {
        const [access, payload] = await Promise.all([
          api.getMe().catch(
            (): CurrentUserAccess => ({
              authenticated: false,
              role: 'guest',
              canEditFaculty: false,
            })
          ),
          api.bootstrap(),
        ]);
        if (!cancelled) {
          setUserAccess(access);
          setData(payload);
          setError(null);
          setLoading(false);
        }
      } catch (err: unknown) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to load digital library data.');
          setLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authReady, user?.uid]);

  const requireSignedIn = (actionDesc: string): boolean => {
    if (!user) {
      setAuthPrompt({ open: true, message: actionDesc });
      return false;
    }
    return true;
  };

  const runAuthedMutation = async <T,>(
    actionDesc: string,
    fn: () => Promise<T>,
    successMsg: string
  ): Promise<boolean> => {
    if (!requireSignedIn(actionDesc)) return false;
    try {
      await fn();
      const fresh = await api.bootstrap();
      setData(fresh);
      showToast('success', successMsg);
      return true;
    } catch (err: unknown) {
      const e = err as Error & { status?: number };
      if (e.status === 401) {
        setAuthPrompt({ open: true, message: actionDesc });
      } else {
        showToast('error', e.message || 'Unable to save changes.');
      }
      return false;
    }
  };

  const handleNavigate = (section: NavSection, subject?: SubjectSlug) => {
    setActiveSection(section);
    if (subject) {
      setActiveSubject(subject);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenResource = async (resource: ResourceRecord) => {
    try {
      await api.trackResourceView(resource.id);
      setData((prev) =>
        prev
          ? {
              ...prev,
              resources: prev.resources.map((r) =>
                r.id === resource.id
                  ? {
                      ...r,
                      viewCount: r.viewCount + 1,
                      lastViewedAt: new Date().toISOString(),
                    }
                  : r
              ),
            }
          : prev
      );
    } catch {
      // Non-blocking view telemetry
    }
    const anchor = document.createElement('a');
    anchor.href = resource.url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.click();
  };

  const handleSaveProfile = (updates: Partial<StudentProfile>) =>
    runAuthedMutation(
      'Sign in with Google to update your student profile and social links.',
      () => api.updateProfile(updates),
      'Student profile updated.'
    );

  const handleSaveFaculty = (id: number, updates: Partial<FacultyProfile>) =>
    runAuthedMutation(
      'Sign in with an authorized faculty or admin account to update this portfolio.',
      () => api.updateFaculty(id, updates as Record<string, unknown>),
      'Faculty portfolio updated.'
    );

  const handleUploadPhoto = async (
    target: 'student' | 'faculty',
    dataUrl: string
  ): Promise<string | null> => {
    const promptMsg =
      target === 'faculty'
        ? 'Sign in with an authorized faculty or admin account to upload a faculty photograph.'
        : 'Sign in with Google to upload a new student profile photograph.';
    if (!requireSignedIn(promptMsg)) return null;
    try {
      const res = await api.uploadPhoto(target, dataUrl);
      showToast('success', 'Photograph uploaded. Save changes to apply.');
      return res.url;
    } catch (err: unknown) {
      const e = err as Error & { status?: number };
      if (e.status === 401) {
        setAuthPrompt({ open: true, message: promptMsg });
      } else {
        showToast('error', e.message || 'Unable to upload photograph.');
      }
      return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBFBFD] dark:bg-[#0A0B0E] text-zinc-900 dark:text-zinc-100">
      <Navbar
        activeSection={activeSection}
        activeSubject={activeSubject}
        onNavigate={handleNavigate}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenProfile={() => handleNavigate('student-profile')}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        studentProfile={data?.studentProfile || null}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {loading && !data ? (
          <div className="space-y-6 py-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 h-72 rounded-3xl bg-zinc-200/70 dark:bg-zinc-900 animate-pulse" />
              <div className="lg:col-span-5 h-72 rounded-3xl bg-zinc-200/70 dark:bg-zinc-900 animate-pulse" />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="h-28 rounded-2xl bg-zinc-200/70 dark:bg-zinc-900 animate-pulse"
                />
              ))}
            </div>
          </div>
        ) : error && !data ? (
          <div className="my-12 rounded-3xl bg-white dark:bg-[#14161B] border border-zinc-200 dark:border-zinc-800 p-10 text-center max-w-lg mx-auto">
            <h2 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
              Unable to load library catalog
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2">{error}</p>
            <button
              type="button"
              onClick={fetchBootstrap}
              className="mt-5 px-4 py-2 rounded-xl bg-[#0066CC] text-white text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Retry</span>
            </button>
          </div>
        ) : data ? (
          <>
            {activeSection === 'home' && (
              <HomeDashboard
                data={data}
                onNavigate={handleNavigate}
                onOpenProfile={() => handleNavigate('student-profile')}
                onOpenFacultyPortfolio={() => handleNavigate('faculty-portfolio')}
                onOpenResource={handleOpenResource}
              />
            )}

            {activeSection === 'subjects' && (
              <SubjectsSection
                data={data}
                activeSubject={activeSubject}
                onSelectSubject={(slug) => setActiveSubject(slug)}
                onToggleLesson={async (moduleId, lessonId) => {
                  await runAuthedMutation(
                    'Sign in with Google to save your modular lesson progress.',
                    () => api.toggleLesson(moduleId, lessonId),
                    'Lesson progress saved.'
                  );
                }}
                onToggleTopic={async (topicId) => {
                  await runAuthedMutation(
                    'Sign in with Google to update topic completion progress.',
                    () => api.toggleTopic(topicId),
                    'Topic progress updated.'
                  );
                }}
                onCreateTopic={(payload) =>
                  runAuthedMutation(
                    'Sign in with Google to add a new subject topic.',
                    () => api.createTopic(payload),
                    'New topic added to curriculum.'
                  )
                }
                onToggleExperiment={async (experimentId) => {
                  await runAuthedMutation(
                    'Sign in with Google to update laboratory experiment completion.',
                    () => api.toggleExperiment(experimentId),
                    'Experiment status saved.'
                  );
                }}
                onToggleViva={async (vivaId) => {
                  await runAuthedMutation(
                    'Sign in with Google to track reviewed viva questions.',
                    () => api.toggleViva(vivaId),
                    'Viva review status saved.'
                  );
                }}
                onOpenResource={handleOpenResource}
                onCreateResource={(payload) =>
                  runAuthedMutation(
                    'Sign in with Google to add a resource to the centralized library.',
                    () => api.createResource(payload),
                    'Resource added to library.'
                  )
                }
                onDeleteResource={async (id) => {
                  await runAuthedMutation(
                    'Sign in with Google to delete a library resource.',
                    () => api.deleteResource(id),
                    'Resource removed.'
                  );
                }}
              />
            )}

            {activeSection === 'hackathon' && (
              <HackathonSection
                hackathons={data.hackathons}
                onCreateHackathon={(payload) =>
                  runAuthedMutation(
                    'Sign in with Google to add a hackathon to the hub.',
                    () => api.createHackathon(payload),
                    'Hackathon added.'
                  )
                }
                onUpdateHackathon={async (id, payload) => {
                  await runAuthedMutation(
                    'Sign in with Google to save favorites or update registration status.',
                    () => api.updateHackathon(id, payload),
                    'Hackathon tracking updated.'
                  );
                }}
              />
            )}

            {activeSection === 'projects' && (
              <ProjectsSection
                projects={data.projects}
                onCreateProject={(payload) =>
                  runAuthedMutation(
                    'Sign in with Google to add a new portfolio project.',
                    () => api.createProject(payload),
                    'Project created.'
                  )
                }
                onUpdateProject={(id, payload) =>
                  runAuthedMutation(
                    'Sign in with Google to edit project details.',
                    () => api.updateProject(id, payload),
                    'Project updated.'
                  )
                }
                onDeleteProject={async (id) => {
                  await runAuthedMutation(
                    'Sign in with Google to delete a project record.',
                    () => api.deleteProject(id),
                    'Project removed from portfolio.'
                  );
                }}
              />
            )}

            {activeSection === 'skill-learn' && (
              <SkillLearnSection
                skills={data.skillPaths}
                onToggleSkillTopic={async (skillId, topicIndex) => {
                  await runAuthedMutation(
                    'Sign in with Google to save your skill roadmap progress.',
                    () => api.toggleSkillTopic(skillId, topicIndex),
                    'Skill milestone saved.'
                  );
                }}
              />
            )}

            {activeSection === 'careers' && (
              <CareersSection
                items={data.careerItems}
                studentProfile={data.studentProfile}
                onToggleBookmark={async (id) => {
                  await runAuthedMutation(
                    'Sign in with Google to bookmark career opportunities.',
                    () => api.toggleCareerBookmark(id),
                    'Bookmark updated.'
                  );
                }}
                onCreateCareerItem={(payload) =>
                  runAuthedMutation(
                    'Sign in with Google to add a new resume version.',
                    () => api.createCareerItem(payload),
                    'Resume version saved.'
                  )
                }
              />
            )}

            {activeSection === 'faculty-portfolio' && data.facultyProfiles[0] && (
              <FacultyPortfolioSection
                faculty={data.facultyProfiles[0]}
                resources={data.resources}
                canEditFaculty={userAccess.canEditFaculty}
                isSignedIn={Boolean(user)}
                onBack={() => handleNavigate('home')}
                onOpenResource={handleOpenResource}
                onSaveFaculty={handleSaveFaculty}
                onUploadFacultyPhoto={(dataUrl) => handleUploadPhoto('faculty', dataUrl)}
                onCreateResource={(payload) =>
                  runAuthedMutation(
                    'Sign in with an authorized account to add a teaching resource.',
                    () => api.createResource(payload),
                    'Teaching resource added to library.'
                  )
                }
                onRequestSignIn={(message) => setAuthPrompt({ open: true, message })}
              />
            )}

            {activeSection === 'student-profile' && data.studentProfile && (
              <ProfileModal
                profile={data.studentProfile}
                projects={data.projects}
                hackathons={data.hackathons}
                onBack={() => handleNavigate('home')}
                onNavigate={handleNavigate}
                onSaveProfile={handleSaveProfile}
                onUploadPhoto={(dataUrl) => handleUploadPhoto('student', dataUrl)}
              />
            )}
          </>
        ) : null}
      </main>

      {/* Quiet Institutional Footer */}
      <footer className="border-t border-zinc-200/80 dark:border-zinc-800/80 bg-white/60 dark:bg-[#0D0F13]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-zinc-500 dark:text-zinc-400">
          <div className="flex items-center gap-3">
            <MbuLogoMark className="h-9 w-9" padding="p-0.5" />
            <div>
              <div className="font-semibold text-zinc-900 dark:text-zinc-200">
                MBU Digital Library — Mohan Babu University
              </div>
              <div className="mt-0.5">
                School of Computing · Sree Sainath Nagar, Tirupati – 517102, Andhra Pradesh
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => handleNavigate('subjects', 'data-science')}
              className="hover:text-zinc-900 dark:hover:text-white cursor-pointer"
            >
              Data Science
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('subjects', 'cloud-computing')}
              className="hover:text-zinc-900 dark:hover:text-white cursor-pointer"
            >
              Cloud Computing
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('faculty-portfolio')}
              className="hover:text-zinc-900 dark:hover:text-white cursor-pointer"
            >
              Faculty Portfolio
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('student-profile')}
              className="hover:text-zinc-900 dark:hover:text-white cursor-pointer"
            >
              Student Profile
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hover:text-zinc-900 dark:hover:text-white cursor-pointer"
            >
              Global Search
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      {data && (
        <GlobalSearchModal
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
          data={data}
          onSelectResult={(section, subject) => handleNavigate(section, subject)}
        />
      )}

      <AuthPromptModal
        open={authPrompt.open}
        actionDescription={authPrompt.message}
        onClose={() => setAuthPrompt({ open: false, message: '' })}
      />

      {/* Feedback Toast */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl text-xs font-medium shadow-lg border ${
            toast.type === 'success'
              ? 'bg-zinc-950 text-white border-zinc-800 dark:bg-white dark:text-zinc-950 dark:border-zinc-200'
              : 'bg-rose-600 text-white border-rose-700'
          }`}
        >
          {toast.text}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <LibraryAppShell />
    </AuthProvider>
  );
}
