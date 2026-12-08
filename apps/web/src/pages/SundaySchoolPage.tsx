import React, { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  CalendarCheck2,
  CheckCircle2,
  ChevronLeft,
  Clock,
  GraduationCap,
  HelpCircle,
} from 'lucide-react';
import type {
  AttendanceRecord,
  Course,
  CourseTrack,
  Enrollment,
  Lesson,
  QuizQuestion,
} from '@eotc/shared';
import { useApp } from '../context/AppContext.tsx';
import { api } from '../lib/api.ts';

export function SundaySchoolPage() {
  const { user, lang, tr, setAuthModalOpen } = useApp();
  const [courses, setCourses] = useState<Course[]>([]);
  const [track, setTrack] = useState<string>('ALL');
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [courseDetail, setCourseDetail] = useState<{
    course: Course;
    lessons: Lesson[];
    quiz: Array<Omit<QuizQuestion, 'correctIndex'>>;
    enrollment: Enrollment | null;
  } | null>(null);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [showQuiz, setShowQuiz] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [quizResult, setQuizResult] = useState<{
    scorePercent: number;
    correctCount: number;
    totalQuestions: number;
    passed: boolean;
  } | null>(null);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [tab, setTab] = useState<'courses' | 'attendance'>('courses');
  const [error, setError] = useState('');

  const loadCourses = (selectedTrack?: string) => {
    api
      .getCourses(selectedTrack && selectedTrack !== 'ALL' ? selectedTrack : undefined)
      .then((res) => setCourses(res.courses))
      .catch(() => {});
  };

  useEffect(() => {
    loadCourses(track);
  }, [track, user]);

  useEffect(() => {
    if (user && tab === 'attendance') {
      api
        .getAttendance()
        .then((res) => setAttendance(res.attendance))
        .catch(() => {});
    }
  }, [user, tab]);

  const openCourse = async (courseId: string) => {
    setError('');
    setQuizResult(null);
    setShowQuiz(false);
    setAnswers({});
    try {
      const detail = await api.getCourseDetail(courseId);
      setCourseDetail(detail);
      setSelectedCourseId(courseId);
      setActiveLessonId(detail.lessons[0]?.id ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load course');
    }
  };

  const handleEnroll = async (courseId: string) => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    try {
      await api.enrollCourse(courseId);
      await openCourse(courseId);
      loadCourses(track);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Enrollment failed');
    }
  };

  const handleCompleteLesson = async (lessonId: string) => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    try {
      await api.completeLesson(lessonId);
      if (selectedCourseId) {
        await openCourse(selectedCourseId);
        loadCourses(track);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update lesson progress');
    }
  };

  const handleSubmitQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    if (!selectedCourseId) return;
    try {
      const res = await api.submitQuiz(selectedCourseId, answers);
      setQuizResult(res);
      await openCourse(selectedCourseId);
      loadCourses(track);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Quiz submission failed');
    }
  };

  const trackLabels: Record<string, { en: string; am: string }> = {
    ALL: { en: 'All Tracks', am: 'ሁሉም ትምህርቶች' },
    DOGMA: { en: 'Dogma (Aemade Mistir)', am: 'መሠረተ ሃይማኖት' },
    MEZMUR: { en: 'St. Yared Zema & Mezmur', am: 'ዜማ እና መዝሙር' },
    CHURCH_HISTORY: { en: 'Church History', am: 'የቤተ ክርስቲያን ታሪክ' },
    GEEZ: { en: 'Ge’ez Language', am: 'የግዕዝ ትምህርት' },
  };

  const activeLesson = courseDetail?.lessons.find((l) => l.id === activeLessonId) ?? null;

  return (
    <div className="container page-shell">
      <div className="page-header">
        <div>
          <h1>{lang === 'am' ? 'የሰንበት ትምህርት ቤት ዲጂታል ትምህርት' : 'Sunday School (Senbet Timhirt Bet) Education'}</h1>
          <p>
            {lang === 'am'
              ? 'መሠረተ ሃይማኖት፣ የቅዱስ ያሬድ ዜማ፣ የቤተ ክርስቲያን ታሪክ እና ግዕዝ — ከፈተና፣ ክትትል እና የምስክር ወረቀት ጋር።'
              : 'Interactive courses in Tewahedo Dogma, St. Yared Zema, Church History, and Ge’ez with quizzes, attendance, and certificates.'}
          </p>
        </div>
        <div className="chip-row">
          <button
            type="button"
            className={`btn btn-sm ${tab === 'courses' ? 'btn-gold' : 'btn-outline'}`}
            onClick={() => {
              setTab('courses');
              setSelectedCourseId(null);
            }}
          >
            <BookOpen size={15} />
            <span>{lang === 'am' ? 'ትምህርቶች' : 'Courses'}</span>
          </button>
          <button
            type="button"
            className={`btn btn-sm ${tab === 'attendance' ? 'btn-gold' : 'btn-outline'}`}
            onClick={() => setTab('attendance')}
          >
            <CalendarCheck2 size={15} />
            <span>{lang === 'am' ? 'የክፍል ክትትል' : 'Attendance'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="alert-error" style={{ marginBottom: 16 }}>
          {error}
        </div>
      )}

      {tab === 'attendance' ? (
        <section className="card">
          <h2 className="card-title">
            <CalendarCheck2 size={20} />
            <span>
              {user && user.role !== 'MEMBER'
                ? lang === 'am'
                  ? 'የሰንበት ት/ቤት የተማሪዎች ክትትል'
                  : 'Sunday School Attendance Log'
                : lang === 'am'
                  ? 'የእኔ የሰንበት ት/ቤት ክትትል'
                  : 'My Sunday School Attendance'}
            </span>
          </h2>
          {!user ? (
            <div style={{ textAlign: 'center', padding: 24 }}>
              <p style={{ color: 'var(--ink-500)' }}>
                {lang === 'am' ? 'የክትትል መዝገብዎን ለማየት ይግቡ።' : 'Sign in to view your class attendance records.'}
              </p>
              <button type="button" className="btn btn-green btn-sm" onClick={() => setAuthModalOpen(true)}>
                {tr('navSignIn')}
              </button>
            </div>
          ) : attendance.length === 0 ? (
            <p style={{ color: 'var(--ink-500)' }}>
              {lang === 'am' ? 'እስካሁን የተመዘገበ ክትትል የለም።' : 'No attendance records found yet.'}
            </p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>{lang === 'am' ? 'ተማሪ' : 'Student'}</th>
                    <th>{lang === 'am' ? 'ትምህርት' : 'Course'}</th>
                    <th>{lang === 'am' ? 'ቀን (ዓ.ም.)' : 'Ethiopian Date'}</th>
                    <th>{lang === 'am' ? 'ሁኔታ' : 'Status'}</th>
                    <th>{lang === 'am' ? 'መዝጋቢ' : 'Recorded By'}</th>
                  </tr>
                </thead>
                <tbody>
                  {attendance.map((rec) => (
                    <tr key={rec.id}>
                      <td><strong>{rec.studentName}</strong></td>
                      <td>{rec.courseTitle}</td>
                      <td>{rec.ethiopianDate}</td>
                      <td>
                        <span className={`badge ${rec.status === 'PRESENT' ? 'badge-green' : 'badge-gold'}`}>
                          {rec.status}
                        </span>
                      </td>
                      <td>{rec.recordedBy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ) : selectedCourseId && courseDetail ? (
        <div>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            style={{ marginBottom: 16 }}
            onClick={() => setSelectedCourseId(null)}
          >
            <ChevronLeft size={16} />
            <span>{lang === 'am' ? 'ወደ ሁሉም ትምህርቶች ተመለስ' : 'Back to All Courses'}</span>
          </button>

          <div className="two-col">
            {/* Course Outline & Quiz Trigger */}
            <aside className="card">
              <span className="badge badge-gold" style={{ marginBottom: 8 }}>
                {lang === 'am'
                  ? trackLabels[courseDetail.course.track]?.am
                  : trackLabels[courseDetail.course.track]?.en}
              </span>
              <h2 style={{ margin: '0 0 6px', color: 'var(--heading-accent)', fontSize: '1.2rem' }}>
                {lang === 'am' ? courseDetail.course.titleAm : courseDetail.course.title}
              </h2>
              <p style={{ fontSize: '0.84rem', color: 'var(--ink-500)', margin: '0 0 14px' }}>
                {lang === 'am' ? 'መምህር፦ ' : 'Instructor: '}
                <strong>{courseDetail.course.instructorName}</strong>
              </p>

              {courseDetail.enrollment ? (
                <div style={{ marginBottom: 16, background: 'var(--cream-50)', padding: 12, borderRadius: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: 6 }}>
                    <span>{lang === 'am' ? 'የትምህርት ሂደት' : 'Course Progress'}</span>
                    <strong>{courseDetail.enrollment.progressPercent}%</strong>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${courseDetail.enrollment.progressPercent}%` }}
                    />
                  </div>
                  {courseDetail.enrollment.certificateCode && (
                    <div
                      style={{
                        marginTop: 10,
                        padding: '8px 10px',
                        borderRadius: 10,
                        background: 'var(--green-100)',
                        color: 'var(--heading-accent)',
                        fontSize: '0.82rem',
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      <Award size={16} />
                      <span>
                        {tr('certificateEarned')}: {courseDetail.enrollment.certificateCode}
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  className="btn btn-gold"
                  style={{ width: '100%', marginBottom: 16 }}
                  onClick={() => handleEnroll(courseDetail.course.id)}
                >
                  <GraduationCap size={16} />
                  <span>{tr('enrollCourse')}</span>
                </button>
              )}

              <div style={{ display: 'grid', gap: 8 }}>
                {courseDetail.lessons.map((les) => {
                  const isActive = !showQuiz && activeLessonId === les.id;
                  return (
                    <button
                      key={les.id}
                      type="button"
                      className="btn btn-outline"
                      style={{
                        justifyContent: 'space-between',
                        textAlign: 'left',
                        borderRadius: 12,
                        padding: '10px 12px',
                        borderColor: isActive ? 'var(--green-accent)' : undefined,
                        background: isActive ? 'var(--green-100)' : undefined,
                      }}
                      onClick={() => {
                        setShowQuiz(false);
                        setActiveLessonId(les.id);
                      }}
                    >
                      <span style={{ fontSize: '0.84rem' }}>
                        {les.orderIndex}. {lang === 'am' ? les.titleAm : les.title}
                      </span>
                      {les.completed ? (
                        <CheckCircle2 size={16} color="var(--green-accent)" />
                      ) : (
                        <Clock size={14} color="var(--ink-500)" />
                      )}
                    </button>
                  );
                })}

                {courseDetail.quiz.length > 0 && (
                  <button
                    type="button"
                    className={`btn ${showQuiz ? 'btn-gold' : 'btn-green'}`}
                    style={{ marginTop: 8, borderRadius: 12 }}
                    onClick={() => setShowQuiz(true)}
                  >
                    <HelpCircle size={16} />
                    <span>{tr('takeQuiz')}</span>
                  </button>
                )}
              </div>
            </aside>

            {/* Lesson Reader or Quiz Area */}
            <section className="card">
              {showQuiz ? (
                <form onSubmit={handleSubmitQuiz} className="form-grid">
                  <h2 className="card-title">
                    <HelpCircle size={20} />
                    <span>{lang === 'am' ? 'የመመዘኛ ፈተና' : 'Course Assessment Quiz'}</span>
                  </h2>

                  {quizResult && (
                    <div className={quizResult.passed ? 'alert-success' : 'alert-error'}>
                      <strong>
                        {quizResult.passed
                          ? lang === 'am'
                            ? 'እንኳን ደስ ያለዎት! ፈተናውን በብቃት አልፈዋል።'
                            : 'Congratulations! You passed the assessment.'
                          : lang === 'am'
                            ? 'እባክዎ ትምህርቱን ከለሱ በኋላ እንደገና ይሞክሩ።'
                            : 'Please review the lessons and try again (60% required).'}
                      </strong>{' '}
                      ({quizResult.correctCount}/{quizResult.totalQuestions} — {quizResult.scorePercent}%)
                    </div>
                  )}

                  {courseDetail.quiz.map((q, idx) => {
                    const opts = lang === 'am' && q.optionsAm?.length ? q.optionsAm : q.options;
                    return (
                      <div
                        key={q.id}
                        style={{
                          padding: 14,
                          borderRadius: 12,
                          background: 'var(--cream-50)',
                          border: '1px solid var(--border-soft)',
                        }}
                      >
                        <div style={{ fontWeight: 700, marginBottom: 10, fontSize: '0.92rem' }}>
                          {idx + 1}. {lang === 'am' ? q.questionAm : q.question}
                        </div>
                        <div style={{ display: 'grid', gap: 6 }}>
                          {opts.map((opt, optIdx) => (
                            <label
                              key={optIdx}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 8,
                                cursor: 'pointer',
                                fontSize: '0.86rem',
                                padding: '6px 8px',
                                borderRadius: 8,
                                background: answers[q.id] === optIdx ? 'var(--green-100)' : 'transparent',
                              }}
                            >
                              <input
                                type="radio"
                                name={q.id}
                                checked={answers[q.id] === optIdx}
                                onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                                required
                              />
                              <span>{opt}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    );
                  })}

                  <button type="submit" className="btn btn-gold">
                    <Award size={16} />
                    <span>{tr('submitQuiz')}</span>
                  </button>
                </form>
              ) : activeLesson ? (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <span className="badge badge-green">
                      {lang === 'am' ? `ምዕራፍ ${activeLesson.orderIndex}` : `Lesson ${activeLesson.orderIndex}`}
                    </span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--ink-500)' }}>
                      <Clock size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                      {activeLesson.durationMinutes} {lang === 'am' ? 'ደቂቃ' : 'min'}
                    </span>
                  </div>

                  <h2 style={{ margin: '0 0 12px', color: 'var(--heading-accent)', fontSize: '1.3rem' }}>
                    {lang === 'am' ? activeLesson.titleAm : activeLesson.title}
                  </h2>

                  <div
                    style={{
                      padding: 18,
                      borderRadius: 14,
                      background: 'var(--cream-50)',
                      border: '1px solid var(--border-soft)',
                      fontSize: '0.96rem',
                      lineHeight: 1.75,
                      color: 'var(--ink-900)',
                      marginBottom: 16,
                    }}
                  >
                    {lang === 'am' ? activeLesson.contentAm : activeLesson.content}
                  </div>

                  <div
                    style={{
                      padding: '10px 14px',
                      borderRadius: 10,
                      background: 'var(--gold-100)',
                      color: 'var(--gold-text)',
                      fontSize: '0.84rem',
                      fontWeight: 700,
                      marginBottom: 18,
                    }}
                  >
                    {lang === 'am' ? 'መጽሐፍ ቅዱሳዊ ማጣቀሻ፦ ' : 'Scripture Reference: '}
                    {activeLesson.scriptureReference}
                  </div>

                  <button
                    type="button"
                    className={`btn ${activeLesson.completed ? 'btn-outline' : 'btn-green'}`}
                    onClick={() => handleCompleteLesson(activeLesson.id)}
                  >
                    <CheckCircle2 size={16} />
                    <span>
                      {activeLesson.completed
                        ? lang === 'am'
                          ? 'ትምህርቱ ተጠናቋል'
                          : 'Completed'
                        : tr('markComplete')}
                    </span>
                  </button>
                </div>
              ) : null}
            </section>
          </div>
        </div>
      ) : (
        <div>
          <div className="chip-row" style={{ marginBottom: 20 }}>
            {(['ALL', 'DOGMA', 'MEZMUR', 'CHURCH_HISTORY', 'GEEZ'] as Array<'ALL' | CourseTrack>).map(
              (tKey) => (
                <button
                  key={tKey}
                  type="button"
                  className={`choice-chip ${track === tKey ? 'selected' : ''}`}
                  onClick={() => setTrack(tKey)}
                >
                  {lang === 'am' ? trackLabels[tKey].am : trackLabels[tKey].en}
                </button>
              ),
            )}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
              gap: 20,
            }}
          >
            {courses.map((crs) => (
              <article
                key={crs.id}
                className="card"
                style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="badge badge-gold">
                    {lang === 'am' ? trackLabels[crs.track]?.am : trackLabels[crs.track]?.en}
                  </span>
                  <span className="badge badge-green">{crs.level}</span>
                </div>

                <h3 style={{ margin: 0, color: 'var(--heading-accent)', fontSize: '1.08rem' }}>
                  {lang === 'am' ? crs.titleAm : crs.title}
                </h3>

                <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--ink-500)', flex: 1 }}>
                  {lang === 'am' ? crs.descriptionAm : crs.description}
                </p>

                <div style={{ fontSize: '0.8rem', color: 'var(--ink-700)' }}>
                  {lang === 'am' ? 'መምህር፦ ' : 'Instructor: '}
                  <strong>{crs.instructorName}</strong> · {crs.lessonCount ?? 0}{' '}
                  {lang === 'am' ? 'ምዕራፎች' : 'Lessons'}
                </div>

                {crs.enrollment && (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: 4 }}>
                      <span>{lang === 'am' ? 'ሂደት' : 'Progress'}</span>
                      <strong>{crs.enrollment.progressPercent}%</strong>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{ width: `${crs.enrollment.progressPercent}%` }}
                      />
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  className="btn btn-green"
                  onClick={() => openCourse(crs.id)}
                >
                  <BookOpen size={15} />
                  <span>{crs.enrollment ? tr('continueLearning') : tr('enrollCourse')}</span>
                </button>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
