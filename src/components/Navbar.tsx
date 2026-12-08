import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Search,
  Sun,
  User as UserIcon,
  X,
} from 'lucide-react';
import type { NavSection, StudentProfile, SubjectSlug } from '../types.ts';
import { useAuth } from '../context/AuthContext.tsx';

interface NavbarProps {
  activeSection: NavSection;
  activeSubject: SubjectSlug;
  onNavigate: (section: NavSection, subject?: SubjectSlug) => void;
  onOpenSearch: () => void;
  onOpenProfile: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  studentProfile: StudentProfile | null;
}

export const OFFICIAL_MBU_LOGO = '/assets/aistudio/mbulogo_565762b9.jpeg';

export function MbuLogoMark({
  className = 'h-9 w-9',
  padding = 'p-1',
}: {
  className?: string;
  padding?: string;
}) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-xl bg-white border border-zinc-200/90 dark:border-zinc-700/80 shadow-xs overflow-hidden shrink-0 ${padding} ${className}`}
    >
      <img
        src={OFFICIAL_MBU_LOGO}
        alt="Mohan Babu University Official Logo"
        referrerPolicy="no-referrer"
        className="w-full h-full object-contain"
      />
    </span>
  );
}

export function Navbar({
  activeSection,
  activeSubject,
  onNavigate,
  onOpenSearch,
  onOpenProfile,
  theme,
  onToggleTheme,
  studentProfile,
}: NavbarProps) {
  const { user, signInWithGoogle, signOut, signingIn } = useAuth();
  const [subjectsOpen, setSubjectsOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSubjectsOpen, setMobileSubjectsOpen] = useState(true);

  const subjectsRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (subjectsRef.current && !subjectsRef.current.contains(e.target as Node)) {
        setSubjectsOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const navLinkClass = (isActive: boolean) =>
    `relative py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
      isActive
        ? 'text-zinc-950 dark:text-white after:absolute after:inset-x-0 after:-bottom-[19px] after:h-[2px] after:bg-[#0066CC] dark:after:bg-[#3B9EFF]'
        : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 h-16 bg-white/85 dark:bg-[#0A0B0E]/85 backdrop-blur-xl border-b border-zinc-200/80 dark:border-zinc-800/80">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 text-left shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066CC] rounded-lg cursor-pointer"
        >
          <MbuLogoMark className="h-9 w-9" padding="p-0.5" />
          <span className="font-display text-[15px] font-semibold tracking-tight text-zinc-950 dark:text-white whitespace-nowrap shrink-0">
            MBU Digital Library
          </span>
        </button>

        {/* Zone 2: Exactly Six Main Navigation Headings */}
        <nav
          aria-label="Main navigation"
          className="hidden lg:flex items-center gap-7"
        >
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className={navLinkClass(activeSection === 'home')}
          >
            Home
          </button>

          {/* Subjects Dropdown — Data Science & Cloud Computing exclusively inside */}
          <div className="relative" ref={subjectsRef}>
            <button
              type="button"
              onClick={() => setSubjectsOpen((prev) => !prev)}
              aria-expanded={subjectsOpen}
              className={`flex items-center gap-1 ${navLinkClass(activeSection === 'subjects')}`}
            >
              <span>Subjects</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  subjectsOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {subjectsOpen && (
              <div className="absolute left-0 top-full mt-4 w-72 rounded-2xl bg-white dark:bg-[#14161B] border border-zinc-200 dark:border-zinc-800 shadow-xl shadow-zinc-900/10 dark:shadow-black/50 p-2 z-50">
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('subjects', 'data-science');
                    setSubjectsOpen(false);
                  }}
                  className={`w-full text-left px-3.5 py-3 rounded-xl transition-colors cursor-pointer ${
                    activeSection === 'subjects' && activeSubject === 'data-science'
                      ? 'bg-[#0066CC]/8 dark:bg-[#3B9EFF]/15 text-[#0066CC] dark:text-[#6BB5FF]'
                      : 'hover:bg-zinc-100/80 dark:hover:bg-zinc-800/60 text-zinc-900 dark:text-zinc-100'
                  }`}
                >
                  <div className="text-sm font-semibold">Data Science</div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    5 Modules · 16 Topics · 10 Labs · Viva
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('subjects', 'cloud-computing');
                    setSubjectsOpen(false);
                  }}
                  className={`w-full text-left px-3.5 py-3 rounded-xl mt-1 transition-colors cursor-pointer ${
                    activeSection === 'subjects' && activeSubject === 'cloud-computing'
                      ? 'bg-[#0066CC]/8 dark:bg-[#3B9EFF]/15 text-[#0066CC] dark:text-[#6BB5FF]'
                      : 'hover:bg-zinc-100/80 dark:hover:bg-zinc-800/60 text-zinc-900 dark:text-zinc-100'
                  }`}
                >
                  <div className="text-sm font-semibold">Cloud Computing</div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    5 Modules · 45 Periods · 20 Topics · Viva
                  </div>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('hackathon')}
            className={navLinkClass(activeSection === 'hackathon')}
          >
            Hackathon
          </button>
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className={navLinkClass(activeSection === 'projects')}
          >
            Projects
          </button>
          <button
            type="button"
            onClick={() => onNavigate('skill-learn')}
            className={navLinkClass(activeSection === 'skill-learn')}
          >
            Skill Learn
          </button>
          <button
            type="button"
            onClick={() => onNavigate('careers')}
            className={navLinkClass(activeSection === 'careers')}
          >
            Careers
          </button>
        </nav>

        {/* Zone 3: Search, Theme Toggle & Profile Menu */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Open global search"
            className="h-9 px-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-900/70 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 flex items-center gap-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Search className="w-4 h-4" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden md:inline font-mono text-[11px] text-zinc-400 dark:text-zinc-500 ml-1">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="h-9 w-9 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-900/70 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Profile Menu */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => setProfileMenuOpen((prev) => !prev)}
              aria-label="Open student profile menu"
              className="h-9 pl-1.5 pr-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-900/70 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-2 transition-colors cursor-pointer shrink-0"
            >
              {studentProfile?.avatarUrl ? (
                <img
                  src={studentProfile.avatarUrl}
                  alt={studentProfile.name}
                  referrerPolicy="no-referrer"
                  className="w-6 h-6 rounded-lg object-cover object-[58%_18%]"
                />
              ) : (
                <UserIcon className="w-4 h-4 text-zinc-600 dark:text-zinc-300" />
              )}
              <span className="hidden sm:inline text-xs font-medium text-zinc-800 dark:text-zinc-200 whitespace-nowrap">
                {user ? user.displayName?.split(' ')[0] || 'Account' : studentProfile?.name || 'Profile'}
              </span>
            </button>

            {profileMenuOpen && (
              <div className="absolute right-0 top-full mt-3 w-64 rounded-2xl bg-white dark:bg-[#14161B] border border-zinc-200 dark:border-zinc-800 shadow-xl shadow-zinc-900/10 dark:shadow-black/50 p-2 z-50">
                <div className="px-3 py-2.5 border-b border-zinc-100 dark:border-zinc-800/80">
                  <div className="text-sm font-semibold text-zinc-950 dark:text-white truncate">
                    {studentProfile?.name || 'P Yaswanth'}
                  </div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400 font-mono tabular-nums mt-0.5">
                    {studentProfile?.rollNumber || '24102A030093'} · {studentProfile?.classSection || 'DS2'}
                  </div>
                  {user && (
                    <div className="text-xs text-emerald-700 dark:text-emerald-400 mt-1 truncate">
                      Signed in as {user.email}
                    </div>
                  )}
                </div>

                <div className="pt-1.5 space-y-1">
                  <button
                    type="button"
                    onClick={() => {
                      onOpenProfile();
                      setProfileMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    <UserIcon className="w-4 h-4 text-zinc-500" />
                    <span>Student Profile & Social Links</span>
                  </button>

                  {user ? (
                    <button
                      type="button"
                      onClick={() => {
                        signOut();
                        setProfileMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={signingIn}
                      onClick={async () => {
                        await signInWithGoogle();
                        setProfileMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-[#0066CC] dark:text-[#6BB5FF] hover:bg-[#0066CC]/8 dark:hover:bg-[#3B9EFF]/15 transition-colors cursor-pointer"
                    >
                      <LogIn className="w-4 h-4" />
                      <span>{signingIn ? 'Signing in...' : 'Sign in with Google'}</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="lg:hidden h-10 w-10 rounded-xl border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-700 dark:text-zinc-200 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Collapsible Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0A0B0E] px-4 py-4 space-y-1 shadow-xl">
          <button
            type="button"
            onClick={() => {
              onNavigate('home');
              setMobileMenuOpen(false);
            }}
            className={`w-full text-left px-3.5 py-3 rounded-xl text-sm font-medium ${
              activeSection === 'home'
                ? 'bg-[#0066CC]/10 text-[#0066CC] dark:text-[#6BB5FF]'
                : 'text-zinc-800 dark:text-zinc-200'
            }`}
          >
            Home
          </button>

          <div>
            <button
              type="button"
              onClick={() => setMobileSubjectsOpen((prev) => !prev)}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-medium ${
                activeSection === 'subjects'
                  ? 'bg-[#0066CC]/10 text-[#0066CC] dark:text-[#6BB5FF]'
                  : 'text-zinc-800 dark:text-zinc-200'
              }`}
            >
              <span>Subjects</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${mobileSubjectsOpen ? 'rotate-180' : ''}`}
              />
            </button>
            {mobileSubjectsOpen && (
              <div className="pl-5 mt-1 space-y-1 border-l border-zinc-200 dark:border-zinc-800 ml-3.5">
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('subjects', 'data-science');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-2.5 rounded-lg text-sm text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  Data Science
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('subjects', 'cloud-computing');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-2.5 rounded-lg text-sm text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  Cloud Computing
                </button>
              </div>
            )}
          </div>

          {(['hackathon', 'projects', 'skill-learn', 'careers'] as const).map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => {
                onNavigate(sec);
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left px-3.5 py-3 rounded-xl text-sm font-medium ${
                activeSection === sec
                  ? 'bg-[#0066CC]/10 text-[#0066CC] dark:text-[#6BB5FF]'
                  : 'text-zinc-800 dark:text-zinc-200'
              }`}
            >
              {sec === 'hackathon'
                ? 'Hackathon'
                : sec === 'projects'
                  ? 'Projects'
                  : sec === 'skill-learn'
                    ? 'Skill Learn'
                    : 'Careers'}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
