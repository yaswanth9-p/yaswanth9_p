import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export interface LessonItem {
  id: string;
  title: string;
  duration: string;
  summary: string;
  keyPoints: string[];
  completed: boolean;
}

export interface ExperimentVivaItem {
  question: string;
  answer: string;
}

export interface SkillTopicItem {
  title: string;
  completed: boolean;
}

export interface CareerDetails {
  summary?: string;
  requiredSkills?: string[];
  rounds?: string[];
  aptitudeQuestions?: string[];
  technicalQuestions?: string[];
  codingQuestions?: string[];
  interviewExperiences?: string[];
  hrQuestions?: string[];
  version?: string;
  templateType?: string;
  platform?: string;
  difficulty?: string;
}

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  role: text('role').notNull().default('student'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const studentProfiles = pgTable('student_profiles', {
  id: serial('id').primaryKey(),
  userUid: text('user_uid').notNull().unique(),
  name: text('name').notNull(),
  rollNumber: text('roll_number').notNull(),
  department: text('department').notNull(),
  branch: text('branch').notNull(),
  classSection: text('class_section').notNull(),
  semester: text('semester').notNull(),
  university: text('university').notNull(),
  bio: text('bio').notNull().default(''),
  avatarUrl: text('avatar_url').notNull().default(''),
  email: text('email').notNull().default(''),
  linkedinUrl: text('linkedin_url').notNull().default(''),
  githubUrl: text('github_url').notNull().default(''),
  portfolioUrl: text('portfolio_url').notNull().default(''),
  leetcodeUrl: text('leetcode_url').notNull().default(''),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export interface FacultyQualification {
  degree: string;
  institution: string;
  specialization: string;
  year: string;
}

export interface FacultyPublication {
  title: string;
  authors: string;
  venue: string;
  date: string;
  type: 'Journal Paper' | 'Research Article' | 'Conference' | 'Book' | 'Research Project';
  doiOrLink: string;
}

export interface FacultyExperienceItem {
  role: string;
  institution: string;
  period: string;
  category: 'Teaching' | 'Industry' | 'Administrative';
  responsibilities: string;
}

export interface FacultyAchievementItem {
  title: string;
  issuer: string;
  year: string;
  category: 'Award' | 'Certification' | 'Workshop' | 'FDP' | 'Achievement';
}

export const facultyProfiles = pgTable('faculty_profiles', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  designation: text('designation').notNull(),
  department: text('department').notNull(),
  university: text('university').notNull(),
  course: text('course').notNull(),
  avatarUrl: text('avatar_url').notNull().default(''),
  specialization: text('specialization').notNull().default(''),
  officeHours: text('office_hours').notNull().default(''),
  introduction: text('introduction').notNull().default(''),
  teachingInterestsJson: jsonb('teaching_interests_json').$type<string[]>().notNull().default([]),
  qualificationsJson: jsonb('qualifications_json').$type<FacultyQualification[]>().notNull().default([]),
  subjectsTaughtJson: jsonb('subjects_taught_json').$type<string[]>().notNull().default([]),
  coursesHandledJson: jsonb('courses_handled_json').$type<string[]>().notNull().default([]),
  teachingExperienceSummary: text('teaching_experience_summary').notNull().default(''),
  academicResponsibilitiesJson: jsonb('academic_responsibilities_json').$type<string[]>().notNull().default([]),
  teachingMethodologiesJson: jsonb('teaching_methodologies_json').$type<string[]>().notNull().default([]),
  researchInterestsJson: jsonb('research_interests_json').$type<string[]>().notNull().default([]),
  publicationsJson: jsonb('publications_json').$type<FacultyPublication[]>().notNull().default([]),
  experienceJson: jsonb('experience_json').$type<FacultyExperienceItem[]>().notNull().default([]),
  achievementsJson: jsonb('achievements_json').$type<FacultyAchievementItem[]>().notNull().default([]),
  officialEmail: text('official_email').notNull().default(''),
  linkedinUrl: text('linkedin_url').notNull().default(''),
  googleScholarUrl: text('google_scholar_url').notNull().default(''),
  researchGateUrl: text('research_gate_url').notNull().default(''),
  otherProfileUrl: text('other_profile_url').notNull().default(''),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const subjects = pgTable('subjects', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  code: text('code').notNull(),
  description: text('description').notNull(),
  coverImage: text('cover_image').notNull().default(''),
  semester: text('semester').notNull(),
  credits: integer('credits').notNull().default(4),
});

export const courseModules = pgTable('course_modules', {
  id: serial('id').primaryKey(),
  subjectSlug: text('subject_slug')
    .notNull()
    .references(() => subjects.slug),
  moduleNumber: text('module_number').notNull(),
  title: text('title').notNull(),
  periods: integer('periods').notNull(),
  lessonsCount: integer('lessons_count').notNull(),
  summary: text('summary').notNull(),
  lessonsJson: jsonb('lessons_json').$type<LessonItem[]>().notNull(),
});

export const subjectTopics = pgTable('subject_topics', {
  id: serial('id').primaryKey(),
  subjectSlug: text('subject_slug')
    .notNull()
    .references(() => subjects.slug),
  topicOrder: integer('topic_order').notNull(),
  title: text('title').notNull(),
  subtopicsJson: jsonb('subtopics_json').$type<string[]>().notNull(),
  notes: text('notes').notNull(),
  codeExample: text('code_example').notNull().default(''),
  diagramSummary: text('diagram_summary').notNull().default(''),
  practicalExercise: text('practical_exercise').notNull().default(''),
  externalUrl: text('external_url').notNull().default(''),
  pdfTitle: text('pdf_title').notNull().default(''),
  completed: boolean('completed').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const labExperiments = pgTable('lab_experiments', {
  id: serial('id').primaryKey(),
  subjectSlug: text('subject_slug')
    .notNull()
    .references(() => subjects.slug),
  experimentNumber: integer('experiment_number').notNull(),
  title: text('title').notNull(),
  aim: text('aim').notNull(),
  requirements: text('requirements').notNull(),
  theory: text('theory').notNull(),
  algorithm: text('algorithm').notNull(),
  sourceCode: text('source_code').notNull(),
  expectedOutput: text('expected_output').notNull(),
  result: text('result').notNull(),
  vivaQuestionsJson: jsonb('viva_questions_json')
    .$type<ExperimentVivaItem[]>()
    .notNull(),
  completed: boolean('completed').notNull().default(false),
});

export const vivaQuestions = pgTable('viva_questions', {
  id: serial('id').primaryKey(),
  subjectSlug: text('subject_slug')
    .notNull()
    .references(() => subjects.slug),
  category: text('category').notNull(),
  question: text('question').notNull(),
  answer: text('answer').notNull(),
  difficulty: text('difficulty').notNull().default('Core'),
  reviewed: boolean('reviewed').notNull().default(false),
});

export const resources = pgTable('resources', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  resourceType: text('resource_type').notNull(),
  section: text('section').notNull(),
  subjectSlug: text('subject_slug'),
  topic: text('topic').notNull().default(''),
  subtopic: text('subtopic').notNull().default(''),
  tagsJson: jsonb('tags_json').$type<string[]>().notNull(),
  url: text('url').notNull(),
  author: text('author').notNull().default('School of Computing'),
  viewCount: integer('view_count').notNull().default(0),
  lastViewedAt: timestamp('last_viewed_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const hackathons = pgTable('hackathons', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  organizer: text('organizer').notNull(),
  description: text('description').notNull(),
  theme: text('theme').notNull(),
  status: text('status').notNull(),
  problemStatementsJson: jsonb('problem_statements_json').$type<string[]>().notNull(),
  registrationLink: text('registration_link').notNull().default(''),
  registrationDeadline: text('registration_deadline').notNull(),
  eventDate: text('event_date').notNull(),
  teamDetails: text('team_details').notNull().default(''),
  submissionDetails: text('submission_details').notNull().default(''),
  projectLink: text('project_link').notNull().default(''),
  result: text('result').notNull().default(''),
  certificateUrl: text('certificate_url').notNull().default(''),
  prizeInfo: text('prize_info').notNull().default(''),
  officialWebsite: text('official_website').notNull().default(''),
  isFavorite: boolean('is_favorite').notNull().default(false),
  registrationStatus: text('registration_status').notNull().default('Not Registered'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const projects = pgTable('projects', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  category: text('category').notNull(),
  technologiesJson: jsonb('technologies_json').$type<string[]>().notNull(),
  status: text('status').notNull(),
  githubUrl: text('github_url').notNull().default(''),
  liveDemoUrl: text('live_demo_url').notNull().default(''),
  coverImage: text('cover_image').notNull().default(''),
  documentation: text('documentation').notNull().default(''),
  teamMembers: text('team_members').notNull().default('P Yaswanth'),
  projectDate: text('project_date').notNull(),
  relatedHackathon: text('related_hackathon').notNull().default(''),
  featured: boolean('featured').notNull().default(false),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const skillPaths = pgTable('skill_paths', {
  id: serial('id').primaryKey(),
  domain: text('domain').notNull(),
  title: text('title').notNull(),
  level: text('level').notNull(),
  summary: text('summary').notNull(),
  topicsJson: jsonb('topics_json').$type<SkillTopicItem[]>().notNull(),
  externalUrl: text('external_url').notNull().default(''),
  provider: text('provider').notNull().default('Self-Paced'),
  status: text('status').notNull().default('In Progress'),
});

export const careerItems = pgTable('career_items', {
  id: serial('id').primaryKey(),
  itemType: text('item_type').notNull(),
  title: text('title').notNull(),
  organization: text('organization').notNull(),
  roleOrTopic: text('role_or_topic').notNull().default(''),
  eligibility: text('eligibility').notNull().default(''),
  compensation: text('compensation').notNull().default(''),
  location: text('location').notNull().default(''),
  deadline: text('deadline').notNull().default(''),
  link: text('link').notNull().default(''),
  detailsJson: jsonb('details_json').$type<CareerDetails>().notNull(),
  bookmarked: boolean('bookmarked').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const subjectsRelations = relations(subjects, ({ many }) => ({
  modules: many(courseModules),
  topics: many(subjectTopics),
  experiments: many(labExperiments),
  vivaQuestions: many(vivaQuestions),
}));

export const courseModulesRelations = relations(courseModules, ({ one }) => ({
  subject: one(subjects, {
    fields: [courseModules.subjectSlug],
    references: [subjects.slug],
  }),
}));

export const subjectTopicsRelations = relations(subjectTopics, ({ one }) => ({
  subject: one(subjects, {
    fields: [subjectTopics.subjectSlug],
    references: [subjects.slug],
  }),
}));

export const labExperimentsRelations = relations(labExperiments, ({ one }) => ({
  subject: one(subjects, {
    fields: [labExperiments.subjectSlug],
    references: [subjects.slug],
  }),
}));

export const vivaQuestionsRelations = relations(vivaQuestions, ({ one }) => ({
  subject: one(subjects, {
    fields: [vivaQuestions.subjectSlug],
    references: [subjects.slug],
  }),
}));
