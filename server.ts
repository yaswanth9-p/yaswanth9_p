import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { asc, desc, eq, sql } from 'drizzle-orm';
import { createServer as createViteServer } from 'vite';
import { db } from './src/db/index.ts';
import {
  careerItems,
  courseModules,
  facultyProfiles,
  hackathons,
  labExperiments,
  projects,
  resources,
  skillPaths,
  studentProfiles,
  subjectTopics,
  subjects,
  vivaQuestions,
} from './src/db/schema.ts';
import type {
  FacultyAchievementItem,
  FacultyExperienceItem,
  FacultyPublication,
  FacultyQualification,
} from './src/db/schema.ts';
import { ensureSeeded } from './src/db/seedData.ts';
import {
  AuthRequest,
  optionalAuth,
  requireAuth,
  requireFacultyOrAdmin,
} from './src/middleware/auth.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '8mb' }));

const UPLOADS_DIR = path.resolve(__dirname, 'public', 'uploads');
app.use('/uploads', express.static(UPLOADS_DIR));

function parseId(raw: string | string[] | undefined): number | null {
  const val = Array.isArray(raw) ? raw[0] : raw;
  const num = Number(val);
  if (!Number.isInteger(num) || num <= 0) return null;
  return num;
}

function cleanString(value: unknown, maxLen = 4000): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function cleanSafeImageUrl(value: unknown): string {
  const s = cleanString(value, 500);
  if (!s) return '';
  if (
    s.startsWith('/assets/') ||
    s.startsWith('/uploads/') ||
    s.startsWith('/src/assets/') ||
    s.startsWith('https://')
  ) {
    return s;
  }
  return '';
}

function cleanStringArray(value: unknown, maxItems = 30): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => cleanString(item, 240))
    .filter(Boolean)
    .slice(0, maxItems);
}

app.get('/api/me', optionalAuth, (req: AuthRequest, res) => {
  if (!req.dbUser) {
    return res.json({
      authenticated: false,
      role: 'guest',
      canEditFaculty: false,
    });
  }
  const role = req.dbUser.role as 'student' | 'faculty' | 'admin';
  res.json({
    authenticated: true,
    uid: req.dbUser.uid,
    email: req.dbUser.email,
    role,
    canEditFaculty: role === 'admin' || role === 'faculty',
  });
});

app.get('/api/bootstrap', optionalAuth, async (req: AuthRequest, res) => {
  try {
    await ensureSeeded();

    const [
      studentRows,
      facultyRows,
      subjectRows,
      moduleRows,
      topicRows,
      experimentRows,
      vivaRows,
      resourceRows,
      hackathonRows,
      projectRows,
      skillRows,
      careerRows,
    ] = await Promise.all([
      db.select().from(studentProfiles).orderBy(asc(studentProfiles.id)).limit(1),
      db.select().from(facultyProfiles).orderBy(asc(facultyProfiles.id)),
      db.select().from(subjects).orderBy(asc(subjects.id)),
      db.select().from(courseModules).orderBy(asc(courseModules.subjectSlug), asc(courseModules.moduleNumber)),
      db.select().from(subjectTopics).orderBy(asc(subjectTopics.subjectSlug), asc(subjectTopics.topicOrder)),
      db.select().from(labExperiments).orderBy(asc(labExperiments.experimentNumber)),
      db.select().from(vivaQuestions).orderBy(asc(vivaQuestions.id)),
      db.select().from(resources).orderBy(desc(resources.createdAt)),
      db.select().from(hackathons).orderBy(asc(hackathons.id)),
      db.select().from(projects).orderBy(desc(projects.updatedAt)),
      db.select().from(skillPaths).orderBy(asc(skillPaths.id)),
      db.select().from(careerItems).orderBy(desc(careerItems.createdAt)),
    ]);

    const rawStudent = studentRows[0] || null;
    const safeStudent = rawStudent
      ? {
          ...rawStudent,
          email: req.dbUser ? rawStudent.email : '',
        }
      : null;

    res.json({
      studentProfile: safeStudent,
      facultyProfiles: facultyRows,
      subjects: subjectRows,
      courseModules: moduleRows,
      subjectTopics: topicRows,
      labExperiments: experimentRows,
      vivaQuestions: vivaRows,
      resources: resourceRows,
      hackathons: hackathonRows,
      projects: projectRows,
      skillPaths: skillRows,
      careerItems: careerRows,
    });
  } catch (error) {
    console.error('Bootstrap query failed:', error);
    res.status(500).json({ error: 'Failed to load digital library data.' });
  }
});

// Safe profile photograph upload to local storage (/uploads)
app.post('/api/uploads/photo', requireAuth, async (req: AuthRequest, res) => {
  try {
    const target = req.body?.target === 'faculty' ? 'faculty' : 'student';
    if (target === 'faculty') {
      const role = req.dbUser?.role;
      if (role !== 'admin' && role !== 'faculty') {
        return res.status(403).json({
          error: 'Only authorized administrators or faculty accounts may update the faculty photograph.',
        });
      }
    }

    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const match = dataUrl.match(/^data:(image\/(jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
    if (!match) {
      return res.status(400).json({ error: 'Please upload a valid JPG, PNG, or WebP image.' });
    }

    const ext = match[2] === 'jpeg' ? 'jpg' : match[2];
    const buffer = Buffer.from(match[3], 'base64');
    if (buffer.length > 5 * 1024 * 1024) {
      return res.status(400).json({ error: 'Image size must be 5 MB or smaller.' });
    }

    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    const filename = `${target}_${Date.now()}.${ext}`;
    fs.writeFileSync(path.join(UPLOADS_DIR, filename), buffer);

    res.status(201).json({ url: `/uploads/${filename}` });
  } catch (error) {
    console.error('Photo upload failed:', error);
    res.status(500).json({ error: 'Failed to store uploaded photograph.' });
  }
});

// Track recently viewed resource
app.post('/api/resources/:id/view', async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid resource ID.' });

  try {
    const updated = await db
      .update(resources)
      .set({
        viewCount: sql`${resources.viewCount} + 1`,
        lastViewedAt: new Date(),
      })
      .where(eq(resources.id, id))
      .returning();

    if (!updated.length) {
      return res.status(404).json({ error: 'Resource not found.' });
    }
    res.json(updated[0]);
  } catch (error) {
    console.error('Resource view update failed:', error);
    res.status(500).json({ error: 'Failed to record resource view.' });
  }
});

// Update Student Profile, Photo & Social Links
app.put('/api/profile', requireAuth, async (req: AuthRequest, res) => {
  try {
    const existing = await db.select().from(studentProfiles).orderBy(asc(studentProfiles.id)).limit(1);
    if (!existing.length) {
      return res.status(404).json({ error: 'Student profile not found.' });
    }

    const current = existing[0];
    const body = req.body || {};
    const safeAvatar = cleanSafeImageUrl(body.avatarUrl);

    const updated = await db
      .update(studentProfiles)
      .set({
        name: cleanString(body.name, 120) || current.name,
        rollNumber: cleanString(body.rollNumber, 60) || current.rollNumber,
        department: cleanString(body.department, 120) || current.department,
        branch: cleanString(body.branch, 120) || current.branch,
        classSection: cleanString(body.classSection, 40) || current.classSection,
        semester: cleanString(body.semester, 60) || current.semester,
        university: cleanString(body.university, 140) || current.university,
        bio: body.bio !== undefined ? cleanString(body.bio, 600) : current.bio,
        avatarUrl: safeAvatar || current.avatarUrl,
        email: body.email !== undefined ? cleanString(body.email, 140) : current.email,
        linkedinUrl: body.linkedinUrl !== undefined ? cleanString(body.linkedinUrl, 300) : current.linkedinUrl,
        githubUrl: body.githubUrl !== undefined ? cleanString(body.githubUrl, 300) : current.githubUrl,
        portfolioUrl: body.portfolioUrl !== undefined ? cleanString(body.portfolioUrl, 300) : current.portfolioUrl,
        leetcodeUrl: body.leetcodeUrl !== undefined ? cleanString(body.leetcodeUrl, 300) : current.leetcodeUrl,
        updatedAt: new Date(),
      })
      .where(eq(studentProfiles.id, current.id))
      .returning();

    res.json(updated[0]);
  } catch (error) {
    console.error('Profile update failed:', error);
    res.status(500).json({ error: 'Failed to update student profile.' });
  }
});

// Update Faculty Portfolio (Admin / Faculty RBAC protected)
app.put('/api/faculty/:id', requireAuth, requireFacultyOrAdmin, async (req: AuthRequest, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid faculty ID.' });

  try {
    const found = await db.select().from(facultyProfiles).where(eq(facultyProfiles.id, id)).limit(1);
    if (!found.length) {
      return res.status(404).json({ error: 'Faculty profile not found.' });
    }

    const current = found[0];
    const body = req.body || {};
    const safeAvatar = cleanSafeImageUrl(body.avatarUrl);

    const cleanQualifications: FacultyQualification[] = Array.isArray(body.qualificationsJson)
      ? body.qualificationsJson
          .slice(0, 20)
          .map((q: Record<string, unknown>) => ({
            degree: cleanString(q?.degree, 120),
            institution: cleanString(q?.institution, 180),
            specialization: cleanString(q?.specialization, 140),
            year: cleanString(q?.year, 30),
          }))
          .filter((q: FacultyQualification) => q.degree || q.institution)
      : current.qualificationsJson;

    const validPubTypes = new Set([
      'Journal Paper',
      'Research Article',
      'Conference',
      'Book',
      'Research Project',
    ]);
    const cleanPublications: FacultyPublication[] = Array.isArray(body.publicationsJson)
      ? body.publicationsJson
          .slice(0, 50)
          .map((p: Record<string, unknown>) => ({
            title: cleanString(p?.title, 240),
            authors: cleanString(p?.authors, 240),
            venue: cleanString(p?.venue, 200),
            date: cleanString(p?.date, 40),
            type: (validPubTypes.has(String(p?.type)) ? String(p?.type) : 'Journal Paper') as FacultyPublication['type'],
            doiOrLink: cleanString(p?.doiOrLink, 400),
          }))
          .filter((p: FacultyPublication) => p.title)
      : current.publicationsJson;

    const validExpCats = new Set(['Teaching', 'Industry', 'Administrative']);
    const cleanExperience: FacultyExperienceItem[] = Array.isArray(body.experienceJson)
      ? body.experienceJson
          .slice(0, 30)
          .map((e: Record<string, unknown>) => ({
            role: cleanString(e?.role, 140),
            institution: cleanString(e?.institution, 180),
            period: cleanString(e?.period, 80),
            category: (validExpCats.has(String(e?.category)) ? String(e?.category) : 'Teaching') as FacultyExperienceItem['category'],
            responsibilities: cleanString(e?.responsibilities, 600),
          }))
          .filter((e: FacultyExperienceItem) => e.role || e.institution)
      : current.experienceJson;

    const validAchCats = new Set(['Award', 'Certification', 'Workshop', 'FDP', 'Achievement']);
    const cleanAchievements: FacultyAchievementItem[] = Array.isArray(body.achievementsJson)
      ? body.achievementsJson
          .slice(0, 40)
          .map((a: Record<string, unknown>) => ({
            title: cleanString(a?.title, 200),
            issuer: cleanString(a?.issuer, 180),
            year: cleanString(a?.year, 30),
            category: (validAchCats.has(String(a?.category)) ? String(a?.category) : 'Achievement') as FacultyAchievementItem['category'],
          }))
          .filter((a: FacultyAchievementItem) => a.title)
      : current.achievementsJson;

    const updated = await db
      .update(facultyProfiles)
      .set({
        name: cleanString(body.name, 140) || current.name,
        designation: cleanString(body.designation, 140) || current.designation,
        department: cleanString(body.department, 140) || current.department,
        university: cleanString(body.university, 160) || current.university,
        course: cleanString(body.course, 140) || current.course,
        avatarUrl: safeAvatar || current.avatarUrl,
        specialization:
          body.specialization !== undefined ? cleanString(body.specialization, 300) : current.specialization,
        officeHours:
          body.officeHours !== undefined ? cleanString(body.officeHours, 200) : current.officeHours,
        introduction:
          body.introduction !== undefined ? cleanString(body.introduction, 1500) : current.introduction,
        teachingInterestsJson: Array.isArray(body.teachingInterestsJson)
          ? cleanStringArray(body.teachingInterestsJson, 20)
          : current.teachingInterestsJson,
        qualificationsJson: cleanQualifications,
        subjectsTaughtJson: Array.isArray(body.subjectsTaughtJson)
          ? cleanStringArray(body.subjectsTaughtJson, 20)
          : current.subjectsTaughtJson,
        coursesHandledJson: Array.isArray(body.coursesHandledJson)
          ? cleanStringArray(body.coursesHandledJson, 20)
          : current.coursesHandledJson,
        teachingExperienceSummary:
          body.teachingExperienceSummary !== undefined
            ? cleanString(body.teachingExperienceSummary, 1000)
            : current.teachingExperienceSummary,
        academicResponsibilitiesJson: Array.isArray(body.academicResponsibilitiesJson)
          ? cleanStringArray(body.academicResponsibilitiesJson, 20)
          : current.academicResponsibilitiesJson,
        teachingMethodologiesJson: Array.isArray(body.teachingMethodologiesJson)
          ? cleanStringArray(body.teachingMethodologiesJson, 20)
          : current.teachingMethodologiesJson,
        researchInterestsJson: Array.isArray(body.researchInterestsJson)
          ? cleanStringArray(body.researchInterestsJson, 20)
          : current.researchInterestsJson,
        publicationsJson: cleanPublications,
        experienceJson: cleanExperience,
        achievementsJson: cleanAchievements,
        officialEmail:
          body.officialEmail !== undefined ? cleanString(body.officialEmail, 160) : current.officialEmail,
        linkedinUrl:
          body.linkedinUrl !== undefined ? cleanString(body.linkedinUrl, 300) : current.linkedinUrl,
        googleScholarUrl:
          body.googleScholarUrl !== undefined ? cleanString(body.googleScholarUrl, 300) : current.googleScholarUrl,
        researchGateUrl:
          body.researchGateUrl !== undefined ? cleanString(body.researchGateUrl, 300) : current.researchGateUrl,
        otherProfileUrl:
          body.otherProfileUrl !== undefined ? cleanString(body.otherProfileUrl, 300) : current.otherProfileUrl,
        updatedAt: new Date(),
      })
      .where(eq(facultyProfiles.id, id))
      .returning();

    res.json(updated[0]);
  } catch (error) {
    console.error('Faculty portfolio update failed:', error);
    res.status(500).json({ error: 'Failed to update faculty portfolio.' });
  }
});

// Toggle Module Lesson Completion
app.patch('/api/modules/:id/lessons/:lessonId', requireAuth, async (req: AuthRequest, res) => {
  const id = parseId(req.params.id);
  const lessonId = cleanString(req.params.lessonId, 80);
  if (!id || !lessonId) return res.status(400).json({ error: 'Invalid module or lesson ID.' });

  try {
    const found = await db.select().from(courseModules).where(eq(courseModules.id, id)).limit(1);
    if (!found.length) return res.status(404).json({ error: 'Module not found.' });

    const updatedLessons = found[0].lessonsJson.map((lesson) =>
      lesson.id === lessonId ? { ...lesson, completed: !lesson.completed } : lesson
    );

    const updated = await db
      .update(courseModules)
      .set({ lessonsJson: updatedLessons })
      .where(eq(courseModules.id, id))
      .returning();

    res.json(updated[0]);
  } catch (error) {
    console.error('Lesson toggle failed:', error);
    res.status(500).json({ error: 'Failed to update lesson progress.' });
  }
});

// Toggle Subject Topic Completion
app.patch('/api/topics/:id/toggle', requireAuth, async (req: AuthRequest, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid topic ID.' });

  try {
    const found = await db.select().from(subjectTopics).where(eq(subjectTopics.id, id)).limit(1);
    if (!found.length) return res.status(404).json({ error: 'Topic not found.' });

    const updated = await db
      .update(subjectTopics)
      .set({ completed: !found[0].completed })
      .where(eq(subjectTopics.id, id))
      .returning();

    res.json(updated[0]);
  } catch (error) {
    console.error('Topic toggle failed:', error);
    res.status(500).json({ error: 'Failed to update topic progress.' });
  }
});

// Dynamically Create New Subject Topic (Data Science or Cloud Computing)
app.post('/api/topics', requireAuth, async (req: AuthRequest, res) => {
  try {
    const body = req.body || {};
    const subjectSlug = body.subjectSlug === 'cloud-computing' ? 'cloud-computing' : 'data-science';
    const title = cleanString(body.title, 140);
    const notes = cleanString(body.notes, 3000);
    if (!title || !notes) {
      return res.status(400).json({ error: 'Topic title and study notes are required.' });
    }

    const existingTopics = await db
      .select({ order: subjectTopics.topicOrder })
      .from(subjectTopics)
      .where(eq(subjectTopics.subjectSlug, subjectSlug));

    const maxOrder = existingTopics.reduce((acc, row) => Math.max(acc, row.order), 0);

    const created = await db
      .insert(subjectTopics)
      .values({
        subjectSlug,
        topicOrder: maxOrder + 1,
        title,
        subtopicsJson: cleanStringArray(body.subtopics, 12),
        notes,
        codeExample: cleanString(body.codeExample, 3000),
        diagramSummary: cleanString(body.diagramSummary, 400),
        practicalExercise: cleanString(body.practicalExercise, 600),
        externalUrl: cleanString(body.externalUrl, 300),
        pdfTitle: cleanString(body.pdfTitle, 140) || `${title.replace(/\s+/g, '_')}_Notes.pdf`,
        completed: false,
      })
      .returning();

    res.status(201).json(created[0]);
  } catch (error) {
    console.error('Create topic failed:', error);
    res.status(500).json({ error: 'Failed to create topic.' });
  }
});

// Toggle Lab Experiment Completion
app.patch('/api/experiments/:id/toggle', requireAuth, async (req: AuthRequest, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid experiment ID.' });

  try {
    const found = await db.select().from(labExperiments).where(eq(labExperiments.id, id)).limit(1);
    if (!found.length) return res.status(404).json({ error: 'Experiment not found.' });

    const updated = await db
      .update(labExperiments)
      .set({ completed: !found[0].completed })
      .where(eq(labExperiments.id, id))
      .returning();

    res.json(updated[0]);
  } catch (error) {
    console.error('Experiment toggle failed:', error);
    res.status(500).json({ error: 'Failed to update experiment status.' });
  }
});

// Toggle Viva Question Reviewed
app.patch('/api/viva/:id/toggle', requireAuth, async (req: AuthRequest, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid viva question ID.' });

  try {
    const found = await db.select().from(vivaQuestions).where(eq(vivaQuestions.id, id)).limit(1);
    if (!found.length) return res.status(404).json({ error: 'Viva question not found.' });

    const updated = await db
      .update(vivaQuestions)
      .set({ reviewed: !found[0].reviewed })
      .where(eq(vivaQuestions.id, id))
      .returning();

    res.json(updated[0]);
  } catch (error) {
    console.error('Viva toggle failed:', error);
    res.status(500).json({ error: 'Failed to update viva review state.' });
  }
});

// Centralized Resource CRUD
app.post('/api/resources', requireAuth, async (req: AuthRequest, res) => {
  try {
    const body = req.body || {};
    const title = cleanString(body.title, 180);
    const description = cleanString(body.description, 1000);
    const url = cleanString(body.url, 500);
    if (!title || !description || !url) {
      return res.status(400).json({ error: 'Title, description, and reference URL are required.' });
    }

    const created = await db
      .insert(resources)
      .values({
        title,
        description,
        resourceType: cleanString(body.resourceType, 60) || 'Notes',
        section: cleanString(body.section, 60) || 'Subjects',
        subjectSlug: body.subjectSlug ? cleanString(body.subjectSlug, 60) : null,
        topic: cleanString(body.topic, 120),
        subtopic: cleanString(body.subtopic, 120),
        tagsJson: cleanStringArray(body.tags, 10),
        url,
        author: cleanString(body.author, 100) || req.user?.name || 'P Yaswanth',
      })
      .returning();

    res.status(201).json(created[0]);
  } catch (error) {
    console.error('Create resource failed:', error);
    res.status(500).json({ error: 'Failed to create resource.' });
  }
});

app.delete('/api/resources/:id', requireAuth, async (req: AuthRequest, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid resource ID.' });

  try {
    const deleted = await db.delete(resources).where(eq(resources.id, id)).returning();
    if (!deleted.length) return res.status(404).json({ error: 'Resource not found.' });
    res.json({ deletedId: id });
  } catch (error) {
    console.error('Delete resource failed:', error);
    res.status(500).json({ error: 'Failed to delete resource.' });
  }
});

// Hackathons CRUD
app.post('/api/hackathons', requireAuth, async (req: AuthRequest, res) => {
  try {
    const body = req.body || {};
    const name = cleanString(body.name, 160);
    const organizer = cleanString(body.organizer, 140);
    const description = cleanString(body.description, 1200);
    if (!name || !organizer || !description) {
      return res.status(400).json({ error: 'Hackathon name, organizer, and description are required.' });
    }

    const validStatuses = new Set(['Upcoming', 'Ongoing', 'Completed']);
    const status = validStatuses.has(body.status) ? body.status : 'Upcoming';

    const created = await db
      .insert(hackathons)
      .values({
        name,
        organizer,
        description,
        theme: cleanString(body.theme, 160) || 'Innovation & Engineering',
        status,
        problemStatementsJson: cleanStringArray(body.problemStatements, 10),
        registrationLink: cleanString(body.registrationLink, 400),
        registrationDeadline: cleanString(body.registrationDeadline, 40) || '2027-01-15',
        eventDate: cleanString(body.eventDate, 60) || '2027-02-01',
        teamDetails: cleanString(body.teamDetails, 240),
        submissionDetails: cleanString(body.submissionDetails, 400),
        projectLink: cleanString(body.projectLink, 400),
        result: cleanString(body.result, 240),
        certificateUrl: cleanString(body.certificateUrl, 400),
        prizeInfo: cleanString(body.prizeInfo, 200),
        officialWebsite: cleanString(body.officialWebsite, 400),
        isFavorite: Boolean(body.isFavorite),
        registrationStatus: cleanString(body.registrationStatus, 40) || 'Not Registered',
      })
      .returning();

    res.status(201).json(created[0]);
  } catch (error) {
    console.error('Create hackathon failed:', error);
    res.status(500).json({ error: 'Failed to create hackathon.' });
  }
});

app.patch('/api/hackathons/:id', requireAuth, async (req: AuthRequest, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid hackathon ID.' });

  try {
    const found = await db.select().from(hackathons).where(eq(hackathons.id, id)).limit(1);
    if (!found.length) return res.status(404).json({ error: 'Hackathon not found.' });

    const current = found[0];
    const body = req.body || {};

    const updated = await db
      .update(hackathons)
      .set({
        isFavorite: typeof body.isFavorite === 'boolean' ? body.isFavorite : current.isFavorite,
        registrationStatus: cleanString(body.registrationStatus, 40) || current.registrationStatus,
        teamDetails: body.teamDetails !== undefined ? cleanString(body.teamDetails, 240) : current.teamDetails,
        submissionDetails:
          body.submissionDetails !== undefined ? cleanString(body.submissionDetails, 400) : current.submissionDetails,
        projectLink: body.projectLink !== undefined ? cleanString(body.projectLink, 400) : current.projectLink,
      })
      .where(eq(hackathons.id, id))
      .returning();

    res.json(updated[0]);
  } catch (error) {
    console.error('Update hackathon failed:', error);
    res.status(500).json({ error: 'Failed to update hackathon.' });
  }
});

// Projects CRUD
app.post('/api/projects', requireAuth, async (req: AuthRequest, res) => {
  try {
    const body = req.body || {};
    const title = cleanString(body.title, 160);
    const description = cleanString(body.description, 1500);
    if (!title || !description) {
      return res.status(400).json({ error: 'Project title and description are required.' });
    }

    const created = await db
      .insert(projects)
      .values({
        title,
        description,
        category: cleanString(body.category, 80) || 'Data Science',
        technologiesJson: cleanStringArray(body.technologies, 16),
        status: cleanString(body.status, 40) || 'In Progress',
        githubUrl: cleanString(body.githubUrl, 400),
        liveDemoUrl: cleanString(body.liveDemoUrl, 400),
        coverImage: cleanString(body.coverImage, 400),
        documentation: cleanString(body.documentation, 1500),
        teamMembers: cleanString(body.teamMembers, 240) || 'P Yaswanth',
        projectDate: cleanString(body.projectDate, 30) || '2026-12',
        relatedHackathon: cleanString(body.relatedHackathon, 160),
        featured: Boolean(body.featured),
        updatedAt: new Date(),
      })
      .returning();

    res.status(201).json(created[0]);
  } catch (error) {
    console.error('Create project failed:', error);
    res.status(500).json({ error: 'Failed to create project.' });
  }
});

app.put('/api/projects/:id', requireAuth, async (req: AuthRequest, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid project ID.' });

  try {
    const found = await db.select().from(projects).where(eq(projects.id, id)).limit(1);
    if (!found.length) return res.status(404).json({ error: 'Project not found.' });

    const current = found[0];
    const body = req.body || {};

    const updated = await db
      .update(projects)
      .set({
        title: cleanString(body.title, 160) || current.title,
        description: cleanString(body.description, 1500) || current.description,
        category: cleanString(body.category, 80) || current.category,
        technologiesJson: Array.isArray(body.technologies)
          ? cleanStringArray(body.technologies, 16)
          : current.technologiesJson,
        status: cleanString(body.status, 40) || current.status,
        githubUrl: body.githubUrl !== undefined ? cleanString(body.githubUrl, 400) : current.githubUrl,
        liveDemoUrl: body.liveDemoUrl !== undefined ? cleanString(body.liveDemoUrl, 400) : current.liveDemoUrl,
        documentation: body.documentation !== undefined ? cleanString(body.documentation, 1500) : current.documentation,
        teamMembers: body.teamMembers !== undefined ? cleanString(body.teamMembers, 240) : current.teamMembers,
        projectDate: cleanString(body.projectDate, 30) || current.projectDate,
        relatedHackathon:
          body.relatedHackathon !== undefined ? cleanString(body.relatedHackathon, 160) : current.relatedHackathon,
        featured: typeof body.featured === 'boolean' ? body.featured : current.featured,
        updatedAt: new Date(),
      })
      .where(eq(projects.id, id))
      .returning();

    res.json(updated[0]);
  } catch (error) {
    console.error('Update project failed:', error);
    res.status(500).json({ error: 'Failed to update project.' });
  }
});

app.delete('/api/projects/:id', requireAuth, async (req: AuthRequest, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid project ID.' });

  try {
    const deleted = await db.delete(projects).where(eq(projects.id, id)).returning();
    if (!deleted.length) return res.status(404).json({ error: 'Project not found.' });
    res.json({ deletedId: id });
  } catch (error) {
    console.error('Delete project failed:', error);
    res.status(500).json({ error: 'Failed to delete project.' });
  }
});

// Skill Path Subtopic Progress Toggle
app.patch('/api/skills/:id/topics/:topicIndex', requireAuth, async (req: AuthRequest, res) => {
  const id = parseId(req.params.id);
  const topicIndex = Number(req.params.topicIndex);
  if (!id || !Number.isInteger(topicIndex) || topicIndex < 0) {
    return res.status(400).json({ error: 'Invalid skill path or topic index.' });
  }

  try {
    const found = await db.select().from(skillPaths).where(eq(skillPaths.id, id)).limit(1);
    if (!found.length) return res.status(404).json({ error: 'Skill path not found.' });

    const topics = found[0].topicsJson.map((item, idx) =>
      idx === topicIndex ? { ...item, completed: !item.completed } : item
    );

    const completedCount = topics.filter((t) => t.completed).length;
    const status =
      completedCount === 0
        ? 'Not Started'
        : completedCount === topics.length
          ? 'Completed'
          : 'In Progress';

    const updated = await db
      .update(skillPaths)
      .set({ topicsJson: topics, status })
      .where(eq(skillPaths.id, id))
      .returning();

    res.json(updated[0]);
  } catch (error) {
    console.error('Skill toggle failed:', error);
    res.status(500).json({ error: 'Failed to update skill progress.' });
  }
});

// Careers CRUD (Bookmark + Add Resume / Opportunity)
app.patch('/api/careers/:id/bookmark', requireAuth, async (req: AuthRequest, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid career item ID.' });

  try {
    const found = await db.select().from(careerItems).where(eq(careerItems.id, id)).limit(1);
    if (!found.length) return res.status(404).json({ error: 'Career item not found.' });

    const updated = await db
      .update(careerItems)
      .set({ bookmarked: !found[0].bookmarked })
      .where(eq(careerItems.id, id))
      .returning();

    res.json(updated[0]);
  } catch (error) {
    console.error('Bookmark toggle failed:', error);
    res.status(500).json({ error: 'Failed to update bookmark.' });
  }
});

app.post('/api/careers', requireAuth, async (req: AuthRequest, res) => {
  try {
    const body = req.body || {};
    const title = cleanString(body.title, 180);
    const organization = cleanString(body.organization, 140);
    if (!title || !organization) {
      return res.status(400).json({ error: 'Title and organization are required.' });
    }

    const created = await db
      .insert(careerItems)
      .values({
        itemType: cleanString(body.itemType, 60) || 'Resume',
        title,
        organization,
        roleOrTopic: cleanString(body.roleOrTopic, 140),
        eligibility: cleanString(body.eligibility, 240),
        compensation: cleanString(body.compensation, 100),
        location: cleanString(body.location, 120),
        deadline: cleanString(body.deadline, 60) || 'Active',
        link: cleanString(body.link, 400),
        detailsJson: {
          summary: cleanString(body.summary, 1000),
          version: cleanString(body.version, 60),
          templateType: cleanString(body.templateType, 100),
          requiredSkills: cleanStringArray(body.requiredSkills, 12),
        },
        bookmarked: true,
      })
      .returning();

    res.status(201).json(created[0]);
  } catch (error) {
    console.error('Create career item failed:', error);
    res.status(500).json({ error: 'Failed to save career record.' });
  }
});

async function startServer() {
  const PORT = 3000;

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MBU Data Science Digital Library server running on port ${PORT}`);
  });
}

startServer();
