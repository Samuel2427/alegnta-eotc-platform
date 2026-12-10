import crypto from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import { Router } from 'express';
import { formatEthiopianDate, type CourseTrack } from '@eotc/shared';
import {
  optionalAuth,
  requireAuth,
  requireRole,
  type AuthenticatedRequest,
} from '../auth/crypto.js';

const VALID_TRACKS: CourseTrack[] = ['DOGMA', 'MEZMUR', 'CHURCH_HISTORY', 'GEEZ', 'YOUTH_ETHICS'];

interface EnrollmentRow {
  id: string;
  course_id: string;
  user_id: string;
  progress_percent: number;
  completed_lesson_ids_json: string;
  quiz_score: number | null;
  certificate_code: string | null;
  enrolled_at: string;
  completed_at: string | null;
}

function mapEnrollment(row: EnrollmentRow) {
  return {
    id: row.id,
    courseId: row.course_id,
    userId: row.user_id,
    progressPercent: row.progress_percent,
    completedLessonIds: JSON.parse(row.completed_lesson_ids_json) as string[],
    quizScore: row.quiz_score,
    certificateCode: row.certificate_code,
    enrolledAt: row.enrolled_at,
    completedAt: row.completed_at,
  };
}

export function createSundaySchoolRouter(db: DatabaseSync): Router {
  const router = Router();

  router.get('/courses', requireAuth, (req: AuthenticatedRequest, res) => {
    const { track, age, level } = req.query;
    const conditions: string[] = [];
    const params: Array<string | number> = [];

    if (track && VALID_TRACKS.includes(track as CourseTrack)) {
      conditions.push('c.track = ?');
      params.push(String(track));
    }

    if (age !== undefined && age !== '') {
      const numericAge = Number(age);
      if (Number.isFinite(numericAge) && numericAge > 0) {
        conditions.push('(COALESCE(c.min_age, 5) <= ? AND COALESCE(c.max_age, 99) >= ?)');
        params.push(numericAge, numericAge);
      }
    }

    if (level === 'BEGINNER' || level === 'INTERMEDIATE' || level === 'ADVANCED') {
      conditions.push('c.level = ?');
      params.push(level);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const courses = db
      .prepare(
        `SELECT c.id, c.track, c.level, COALESCE(c.age_group, 'ALL_AGES') AS ageGroup,
                COALESCE(c.min_age, 5) AS minAge, COALESCE(c.max_age, 99) AS maxAge,
                c.title, c.title_am AS titleAm,
                c.description, c.description_am AS descriptionAm,
                c.instructor_name AS instructorName, c.parish_id AS parishId,
                p.name AS parishName,
                (SELECT COUNT(*) FROM lessons l WHERE l.course_id = c.id) AS lessonCount,
                (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.id) AS enrolledCount
         FROM courses c
         LEFT JOIN parishes p ON p.id = c.parish_id
         ${whereClause}
         ORDER BY c.created_at ASC`,
      )
      .all(...params) as Array<Record<string, unknown>>;

    if (req.user) {
      const enrollments = db
        .prepare('SELECT * FROM enrollments WHERE user_id = ?')
        .all(req.user.sub) as unknown as EnrollmentRow[];
      const map = new Map(enrollments.map((e) => [e.course_id, mapEnrollment(e)]));
      for (const crs of courses) {
        crs.enrollment = map.get(String(crs.id)) ?? null;
      }
    }

    res.json({ courses });
  });

  router.get('/courses/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const courseId = String(req.params.id);
    const course = db
      .prepare(
        `SELECT c.id, c.track, c.level, COALESCE(c.age_group, 'ALL_AGES') AS ageGroup,
                COALESCE(c.min_age, 5) AS minAge, COALESCE(c.max_age, 99) AS maxAge,
                c.title, c.title_am AS titleAm,
                c.description, c.description_am AS descriptionAm,
                c.instructor_name AS instructorName, c.parish_id AS parishId,
                p.name AS parishName
         FROM courses c
         LEFT JOIN parishes p ON p.id = c.parish_id
         WHERE c.id = ?`,
      )
      .get(courseId);

    if (!course) {
      res.status(404).json({ error: 'Sunday School course not found.' });
      return;
    }

    const lessons = db
      .prepare(
        `SELECT id, course_id AS courseId, order_index AS orderIndex, title, title_am AS titleAm,
                duration_minutes AS durationMinutes, content, content_am AS contentAm,
                scripture_reference AS scriptureReference,
                media_file_name AS mediaFileName, media_data_url AS mediaDataUrl
         FROM lessons
         WHERE course_id = ?
         ORDER BY order_index ASC`,
      )
      .all(courseId) as Array<Record<string, unknown>>;

    const quizRows = db
      .prepare(
        `SELECT id, question, question_am AS questionAm, options_json, options_am_json, correct_index AS correctIndex
         FROM quiz_questions
         WHERE course_id = ?`,
      )
      .all(courseId) as Array<{
      id: string;
      question: string;
      questionAm: string;
      options_json: string;
      options_am_json: string;
      correctIndex: number;
    }>;

    const quiz = quizRows.map((q) => ({
      id: q.id,
      question: q.question,
      questionAm: q.questionAm,
      options: JSON.parse(q.options_json) as string[],
      optionsAm: JSON.parse(q.options_am_json) as string[],
    }));

    let enrollment = null;
    if (req.user) {
      const row = db
        .prepare('SELECT * FROM enrollments WHERE course_id = ? AND user_id = ?')
        .get(courseId, req.user.sub) as unknown as EnrollmentRow | undefined;
      if (row) {
        enrollment = mapEnrollment(row);
        const completedSet = new Set(enrollment.completedLessonIds);
        for (const l of lessons) {
          l.completed = completedSet.has(String(l.id));
        }
      }
    }

    res.json({ course, lessons, quiz, enrollment });
  });

  router.post('/courses/:id/enroll', requireAuth, (req: AuthenticatedRequest, res) => {
    const courseId = String(req.params.id);
    const course = db.prepare('SELECT id FROM courses WHERE id = ?').get(courseId);
    if (!course) {
      res.status(404).json({ error: 'Course not found.' });
      return;
    }

    const existing = db
      .prepare('SELECT * FROM enrollments WHERE course_id = ? AND user_id = ?')
      .get(courseId, req.user!.sub) as unknown as EnrollmentRow | undefined;
    if (existing) {
      res.json({ enrollment: mapEnrollment(existing) });
      return;
    }

    const id = `enr-${crypto.randomUUID().slice(0, 8)}`;
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO enrollments (id, course_id, user_id, progress_percent, completed_lesson_ids_json, enrolled_at)
       VALUES (?, ?, ?, 0, '[]', ?)`,
    ).run(id, courseId, req.user!.sub, now);

    const created = db
      .prepare('SELECT * FROM enrollments WHERE id = ?')
      .get(id) as unknown as EnrollmentRow;
    res.status(201).json({ enrollment: mapEnrollment(created) });
  });

  router.post('/lessons/:lessonId/complete', requireAuth, (req: AuthenticatedRequest, res) => {
    const lessonId = String(req.params.lessonId);
    const lesson = db
      .prepare('SELECT id, course_id FROM lessons WHERE id = ?')
      .get(lessonId) as { id: string; course_id: string } | undefined;

    if (!lesson) {
      res.status(404).json({ error: 'Lesson not found.' });
      return;
    }

    let enrollment = db
      .prepare('SELECT * FROM enrollments WHERE course_id = ? AND user_id = ?')
      .get(lesson.course_id, req.user!.sub) as unknown as EnrollmentRow | undefined;

    if (!enrollment) {
      const id = `enr-${crypto.randomUUID().slice(0, 8)}`;
      db.prepare(
        `INSERT INTO enrollments (id, course_id, user_id, progress_percent, completed_lesson_ids_json, enrolled_at)
         VALUES (?, ?, ?, 0, '[]', ?)`,
      ).run(id, lesson.course_id, req.user!.sub, new Date().toISOString());
      enrollment = db
        .prepare('SELECT * FROM enrollments WHERE id = ?')
        .get(id) as unknown as EnrollmentRow;
    }

    const completedIds = new Set(JSON.parse(enrollment.completed_lesson_ids_json) as string[]);
    completedIds.add(lesson.id);

    const totalLessons = (
      db.prepare('SELECT COUNT(*) AS count FROM lessons WHERE course_id = ?').get(lesson.course_id) as {
        count: number;
      }
    ).count;

    const progress = totalLessons > 0 ? Math.round((completedIds.size / totalLessons) * 100) : 100;
    db.prepare(
      'UPDATE enrollments SET completed_lesson_ids_json = ?, progress_percent = ? WHERE id = ?',
    ).run(JSON.stringify([...completedIds]), progress, enrollment.id);

    const updated = db
      .prepare('SELECT * FROM enrollments WHERE id = ?')
      .get(enrollment.id) as unknown as EnrollmentRow;
    res.json({ enrollment: mapEnrollment(updated) });
  });

  router.post('/courses/:id/quiz', requireAuth, (req: AuthenticatedRequest, res) => {
    const courseId = String(req.params.id);
    const { answers } = req.body ?? {};
    if (!answers || typeof answers !== 'object') {
      res.status(400).json({ error: 'Quiz answers map is required.' });
      return;
    }

    const questions = db
      .prepare('SELECT id, correct_index FROM quiz_questions WHERE course_id = ?')
      .all(courseId) as Array<{ id: string; correct_index: number }>;

    if (questions.length === 0) {
      res.status(404).json({ error: 'No assessment questions found for this course.' });
      return;
    }

    let correctCount = 0;
    const questionResults = questions.map((q) => {
      const raw = (answers as Record<string, unknown>)[q.id];
      const selectedIndex = raw !== undefined && raw !== null ? Number(raw) : null;
      const isCorrect = selectedIndex === q.correct_index;
      if (isCorrect) correctCount += 1;
      return {
        questionId: q.id,
        selectedIndex,
        correctIndex: q.correct_index,
        isCorrect,
      };
    });

    const scorePercent = Math.round((correctCount / questions.length) * 100);
    const passed = scorePercent >= 60;

    let enrollment = db
      .prepare('SELECT * FROM enrollments WHERE course_id = ? AND user_id = ?')
      .get(courseId, req.user!.sub) as unknown as EnrollmentRow | undefined;

    if (!enrollment) {
      const id = `enr-${crypto.randomUUID().slice(0, 8)}`;
      db.prepare(
        `INSERT INTO enrollments (id, course_id, user_id, progress_percent, completed_lesson_ids_json, enrolled_at)
         VALUES (?, ?, ?, 100, '[]', ?)`,
      ).run(id, courseId, req.user!.sub, new Date().toISOString());
      enrollment = db
        .prepare('SELECT * FROM enrollments WHERE id = ?')
        .get(id) as unknown as EnrollmentRow;
    }

    const certCode =
      passed && !enrollment.certificate_code
        ? `STB-${new Date().getFullYear()}-${crypto.randomInt(10000, 99999)}`
        : enrollment.certificate_code;

    db.prepare(
      `UPDATE enrollments
       SET quiz_score = ?, certificate_code = ?, completed_at = COALESCE(completed_at, ?),
           progress_percent = CASE WHEN ? THEN 100 ELSE progress_percent END
       WHERE id = ?`,
    ).run(scorePercent, certCode, passed ? new Date().toISOString() : null, passed ? 1 : 0, enrollment.id);

    const updated = db
      .prepare('SELECT * FROM enrollments WHERE id = ?')
      .get(enrollment.id) as unknown as EnrollmentRow;
    res.json({
      scorePercent,
      correctCount,
      totalQuestions: questions.length,
      passed,
      questionResults,
      enrollment: mapEnrollment(updated),
    });
  });

  router.get('/attendance', requireAuth, (req: AuthenticatedRequest, res) => {
    const isStaff = ['NATIONAL_ADMIN', 'DIOCESE_ADMIN', 'PARISH_ADMIN', 'TEACHER'].includes(
      req.user!.role,
    );

    const records = isStaff
      ? db
          .prepare(
            `SELECT a.id, a.course_id AS courseId, c.title AS courseTitle, a.parish_id AS parishId,
                    a.student_user_id AS studentUserId, u.full_name AS studentName,
                    a.session_date AS sessionDate, a.ethiopian_date AS ethiopianDate,
                    a.status, a.recorded_by AS recordedBy
             FROM attendance_records a
             JOIN courses c ON c.id = a.course_id
             JOIN users u ON u.id = a.student_user_id
             ORDER BY a.session_date DESC`,
          )
          .all()
      : db
          .prepare(
            `SELECT a.id, a.course_id AS courseId, c.title AS courseTitle, a.parish_id AS parishId,
                    a.student_user_id AS studentUserId, u.full_name AS studentName,
                    a.session_date AS sessionDate, a.ethiopian_date AS ethiopianDate,
                    a.status, a.recorded_by AS recordedBy
             FROM attendance_records a
             JOIN courses c ON c.id = a.course_id
             JOIN users u ON u.id = a.student_user_id
             WHERE a.student_user_id = ?
             ORDER BY a.session_date DESC`,
          )
          .all(req.user!.sub);

    const students = isStaff
      ? db
          .prepare(
            `SELECT id, full_name AS fullName, email, parish_id AS parishId
             FROM users WHERE role = 'MEMBER' ORDER BY full_name ASC`,
          )
          .all()
      : [];

    res.json({ attendance: records, students });
  });

  router.post(
    '/attendance',
    requireAuth,
    requireRole('NATIONAL_ADMIN', 'DIOCESE_ADMIN', 'PARISH_ADMIN', 'TEACHER'),
    (req: AuthenticatedRequest, res) => {
      const { courseId, studentUserId, status = 'PRESENT', sessionDate } = req.body ?? {};
      if (!courseId || !studentUserId || !['PRESENT', 'ABSENT', 'EXCUSED'].includes(status)) {
        res.status(400).json({ error: 'Valid course, student, and attendance status are required.' });
        return;
      }

      const student = db
        .prepare('SELECT id, full_name, parish_id FROM users WHERE id = ?')
        .get(String(studentUserId)) as { id: string; full_name: string; parish_id: string | null } | undefined;
      if (!student) {
        res.status(404).json({ error: 'Student not found.' });
        return;
      }

      const recorder = db
        .prepare('SELECT full_name FROM users WHERE id = ?')
        .get(req.user!.sub) as { full_name: string } | undefined;

      const parsedDate = sessionDate ? new Date(String(sessionDate)) : new Date();
      const etDate = formatEthiopianDate(parsedDate, 'am');
      const id = `att-${crypto.randomUUID().slice(0, 8)}`;

      db.prepare(
        `INSERT INTO attendance_records (id, course_id, parish_id, student_user_id, session_date, ethiopian_date, status, recorded_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(
        id,
        String(courseId),
        student.parish_id || req.user!.parishId || 'par-trinity',
        student.id,
        parsedDate.toISOString().slice(0, 10),
        etDate,
        status,
        recorder?.full_name ?? 'Sunday School Teacher',
      );

      const created = db
        .prepare(
          `SELECT a.id, a.course_id AS courseId, c.title AS courseTitle, a.parish_id AS parishId,
                  a.student_user_id AS studentUserId, u.full_name AS studentName,
                  a.session_date AS sessionDate, a.ethiopian_date AS ethiopianDate,
                  a.status, a.recorded_by AS recordedBy
           FROM attendance_records a
           JOIN courses c ON c.id = a.course_id
           JOIN users u ON u.id = a.student_user_id
           WHERE a.id = ?`,
        )
        .get(id);
      res.status(201).json({ record: created });
    },
  );

  router.get('/my-results', requireAuth, (req: AuthenticatedRequest, res) => {
    const rows = db
      .prepare(
        `SELECT e.id AS enrollmentId, e.course_id AS courseId, c.title AS courseTitle,
                c.title_am AS courseTitleAm, c.track, c.level,
                e.progress_percent AS progressPercent, e.quiz_score AS quizScore,
                e.certificate_code AS certificateCode, e.enrolled_at AS enrolledAt,
                e.completed_at AS completedAt
         FROM enrollments e
         JOIN courses c ON c.id = e.course_id
         WHERE e.user_id = ?
         ORDER BY e.enrolled_at DESC`,
      )
      .all(req.user!.sub) as Array<Record<string, unknown>>;

    const results = rows.map((r) => ({
      ...r,
      passed: r.quizScore !== null && Number(r.quizScore) >= 60,
    }));

    res.json({ results });
  });

  router.get('/certificates/verify/:certificateCode', (req, res) => {
    const code = String(req.params.certificateCode).trim().toUpperCase();
    const cert = db
      .prepare(
        `SELECT e.certificate_code AS certificateCode, e.quiz_score AS quizScore,
                e.completed_at AS completedAt, e.enrolled_at AS enrolledAt,
                u.full_name AS studentName, u.full_name_am AS studentNameAm,
                c.title AS courseTitle, c.title_am AS courseTitleAm,
                c.track, c.level, c.instructor_name AS instructorName,
                p.name AS parishName, p.name_am AS parishNameAm
         FROM enrollments e
         JOIN users u ON u.id = e.user_id
         JOIN courses c ON c.id = e.course_id
         LEFT JOIN parishes p ON p.id = u.parish_id
         WHERE UPPER(e.certificate_code) = ?`,
      )
      .get(code);

    if (!cert) {
      res.status(404).json({
        verified: false,
        error: 'No official system-issued Sunday School certificate matches this code.',
      });
      return;
    }

    res.json({
      verified: true,
      issuedBy: 'Alegnta EOTC National Sunday School System',
      certificate: cert,
    });
  });

  router.post(
    '/courses',
    requireAuth,
    requireRole('NATIONAL_ADMIN', 'DIOCESE_ADMIN', 'PARISH_ADMIN', 'TEACHER'),
    (req: AuthenticatedRequest, res) => {
      const {
        track,
        level = 'BEGINNER',
        ageGroup = 'ALL_AGES',
        minAge = 5,
        maxAge = 99,
        title,
        titleAm,
        description,
        descriptionAm,
      } = req.body ?? {};
      if (!VALID_TRACKS.includes(track) || !title || !titleAm || !description || !descriptionAm) {
        res.status(400).json({ error: 'Track and bilingual title & description are required.' });
        return;
      }

      const teacher = db
        .prepare('SELECT full_name FROM users WHERE id = ?')
        .get(req.user!.sub) as { full_name: string } | undefined;
      const id = `crs-${crypto.randomUUID().slice(0, 8)}`;

      db.prepare(
        `INSERT INTO courses (id, track, level, age_group, min_age, max_age, title, title_am, description, description_am, instructor_name, parish_id, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(
        id,
        track,
        level,
        String(ageGroup),
        Math.max(4, Number(minAge) || 5),
        Math.min(120, Number(maxAge) || 99),
        String(title),
        String(titleAm),
        String(description),
        String(descriptionAm),
        teacher?.full_name ?? 'Sunday School Instructor',
        req.user!.parishId ?? null,
        new Date().toISOString(),
      );

      const created = db
        .prepare(
          `SELECT id, track, level, age_group AS ageGroup, min_age AS minAge, max_age AS maxAge,
                  title, title_am AS titleAm, description, description_am AS descriptionAm,
                  instructor_name AS instructorName, parish_id AS parishId
           FROM courses WHERE id = ?`,
        )
        .get(id);
      res.status(201).json({ course: created });
    },
  );

  router.post(
    '/courses/:id/lessons',
    requireAuth,
    requireRole('NATIONAL_ADMIN', 'DIOCESE_ADMIN', 'PARISH_ADMIN', 'TEACHER'),
    (req, res) => {
      const courseId = String(req.params.id);
      const course = db.prepare('SELECT id FROM courses WHERE id = ?').get(courseId);
      if (!course) {
        res.status(404).json({ error: 'Course not found.' });
        return;
      }

      const {
        title,
        titleAm,
        durationMinutes = 15,
        content,
        contentAm,
        scriptureReference = 'Psalm 150',
        mediaFileName,
        mediaDataUrl,
      } = req.body ?? {};

      if (!title || !titleAm || !content || !contentAm) {
        res.status(400).json({ error: 'Bilingual lesson/mezmur title and content are required.' });
        return;
      }

      const maxRow = db
        .prepare('SELECT COALESCE(MAX(order_index), 0) AS maxOrder FROM lessons WHERE course_id = ?')
        .get(courseId) as { maxOrder: number };
      const id = `les-${crypto.randomUUID().slice(0, 8)}`;

      db.prepare(
        `INSERT INTO lessons (id, course_id, order_index, title, title_am, duration_minutes, content, content_am, scripture_reference, media_file_name, media_data_url)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(
        id,
        courseId,
        maxRow.maxOrder + 1,
        String(title),
        String(titleAm),
        Math.max(1, Number(durationMinutes) || 15),
        String(content),
        String(contentAm),
        String(scriptureReference),
        mediaFileName ? String(mediaFileName).slice(0, 200) : null,
        mediaDataUrl ? String(mediaDataUrl) : null,
      );

      const created = db
        .prepare(
          `SELECT id, course_id AS courseId, order_index AS orderIndex, title, title_am AS titleAm,
                  duration_minutes AS durationMinutes, content, content_am AS contentAm,
                  scripture_reference AS scriptureReference,
                  media_file_name AS mediaFileName, media_data_url AS mediaDataUrl
           FROM lessons WHERE id = ?`,
        )
        .get(id);
      res.status(201).json({ lesson: created });
    },
  );

  return router;
}
