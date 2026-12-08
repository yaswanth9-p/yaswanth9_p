import type {
  CareerDetails,
  ExperimentVivaItem,
  FacultyAchievementItem,
  FacultyExperienceItem,
  FacultyPublication,
  FacultyQualification,
  LessonItem,
  SkillTopicItem,
} from './db/schema.ts';

export type NavSection =
  | 'home'
  | 'subjects'
  | 'hackathon'
  | 'projects'
  | 'skill-learn'
  | 'careers'
  | 'faculty-portfolio'
  | 'student-profile';

export type SubjectSlug = 'data-science' | 'cloud-computing';

export interface CurrentUserAccess {
  authenticated: boolean;
  uid?: string;
  email?: string;
  role: 'guest' | 'student' | 'faculty' | 'admin';
  canEditFaculty: boolean;
}

export interface StudentProfile {
  id: number;
  userUid: string;
  name: string;
  rollNumber: string;
  department: string;
  branch: string;
  classSection: string;
  semester: string;
  university: string;
  bio: string;
  avatarUrl: string;
  email: string;
  linkedinUrl: string;
  githubUrl: string;
  portfolioUrl: string;
  leetcodeUrl: string;
  updatedAt: string;
}

export interface FacultyProfile {
  id: number;
  name: string;
  designation: string;
  department: string;
  university: string;
  course: string;
  avatarUrl: string;
  specialization: string;
  officeHours: string;
  introduction: string;
  teachingInterestsJson: string[];
  qualificationsJson: FacultyQualification[];
  subjectsTaughtJson: string[];
  coursesHandledJson: string[];
  teachingExperienceSummary: string;
  academicResponsibilitiesJson: string[];
  teachingMethodologiesJson: string[];
  researchInterestsJson: string[];
  publicationsJson: FacultyPublication[];
  experienceJson: FacultyExperienceItem[];
  achievementsJson: FacultyAchievementItem[];
  officialEmail: string;
  linkedinUrl: string;
  googleScholarUrl: string;
  researchGateUrl: string;
  otherProfileUrl: string;
  updatedAt: string;
}

export interface SubjectRecord {
  id: number;
  slug: SubjectSlug;
  name: string;
  code: string;
  description: string;
  coverImage: string;
  semester: string;
  credits: number;
}

export interface CourseModuleRecord {
  id: number;
  subjectSlug: SubjectSlug;
  moduleNumber: string;
  title: string;
  periods: number;
  lessonsCount: number;
  summary: string;
  lessonsJson: LessonItem[];
}

export interface SubjectTopicRecord {
  id: number;
  subjectSlug: SubjectSlug;
  topicOrder: number;
  title: string;
  subtopicsJson: string[];
  notes: string;
  codeExample: string;
  diagramSummary: string;
  practicalExercise: string;
  externalUrl: string;
  pdfTitle: string;
  completed: boolean;
  createdAt: string;
}

export interface LabExperimentRecord {
  id: number;
  subjectSlug: SubjectSlug;
  experimentNumber: number;
  title: string;
  aim: string;
  requirements: string;
  theory: string;
  algorithm: string;
  sourceCode: string;
  expectedOutput: string;
  result: string;
  vivaQuestionsJson: ExperimentVivaItem[];
  completed: boolean;
}

export interface VivaQuestionRecord {
  id: number;
  subjectSlug: SubjectSlug;
  category: string;
  question: string;
  answer: string;
  difficulty: string;
  reviewed: boolean;
}

export interface ResourceRecord {
  id: number;
  title: string;
  description: string;
  resourceType: string;
  section: string;
  subjectSlug: string | null;
  topic: string;
  subtopic: string;
  tagsJson: string[];
  url: string;
  author: string;
  viewCount: number;
  lastViewedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface HackathonRecord {
  id: number;
  name: string;
  organizer: string;
  description: string;
  theme: string;
  status: 'Upcoming' | 'Ongoing' | 'Completed';
  problemStatementsJson: string[];
  registrationLink: string;
  registrationDeadline: string;
  eventDate: string;
  teamDetails: string;
  submissionDetails: string;
  projectLink: string;
  result: string;
  certificateUrl: string;
  prizeInfo: string;
  officialWebsite: string;
  isFavorite: boolean;
  registrationStatus: 'Not Registered' | 'Interested' | 'Registered' | 'Submitted';
  createdAt: string;
}

export interface ProjectRecord {
  id: number;
  title: string;
  description: string;
  category: string;
  technologiesJson: string[];
  status: string;
  githubUrl: string;
  liveDemoUrl: string;
  coverImage: string;
  documentation: string;
  teamMembers: string;
  projectDate: string;
  relatedHackathon: string;
  featured: boolean;
  updatedAt: string;
}

export interface SkillPathRecord {
  id: number;
  domain: string;
  title: string;
  level: string;
  summary: string;
  topicsJson: SkillTopicItem[];
  externalUrl: string;
  provider: string;
  status: string;
}

export interface CareerItemRecord {
  id: number;
  itemType: string;
  title: string;
  organization: string;
  roleOrTopic: string;
  eligibility: string;
  compensation: string;
  location: string;
  deadline: string;
  link: string;
  detailsJson: CareerDetails;
  bookmarked: boolean;
  createdAt: string;
}

export interface LibraryBootstrapData {
  studentProfile: StudentProfile;
  facultyProfiles: FacultyProfile[];
  subjects: SubjectRecord[];
  courseModules: CourseModuleRecord[];
  subjectTopics: SubjectTopicRecord[];
  labExperiments: LabExperimentRecord[];
  vivaQuestions: VivaQuestionRecord[];
  resources: ResourceRecord[];
  hackathons: HackathonRecord[];
  projects: ProjectRecord[];
  skillPaths: SkillPathRecord[];
  careerItems: CareerItemRecord[];
}
