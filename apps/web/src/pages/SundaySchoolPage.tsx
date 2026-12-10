import React, { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  CalendarCheck2,
  CheckCircle2,
  ChevronLeft,
  Clock,
  FileAudio,
  GraduationCap,
  HelpCircle,
  PlusCircle,
  Trophy,
  Upload,
  UserCheck,
} from 'lucide-react';
import type {
  AttendanceRecord,
  Course,
  CourseTrack,
  Enrollment,
  Lesson,
  QuizQuestion,
  StudentResult,
} from '@eotc/shared';
import { CertificateModal, type CertificateData } from '../components/CertificateModal.tsx';
import { useApp } from '../context/AppContext.tsx';
import { api } from '../lib/api.ts';

export function SundaySchoolPage() {
  const { user, lang, tr, setAuthModalOpen } = useApp();
  const [courses, setCourses] = useState<Course[]>([]);
  const [results, setResults] = useState<StudentResult[]>([]);
  const [track, setTrack] = useState<string>('ALL');
  const [filterByMyProfile, setFilterByMyProfile] = useState(false);

  // Student Age & Knowledge Level Intake
  const [ageInput, setAgeInput] = useState<string>(user?.age ? String(user.age) : '');
  const [knowledgeLevel, setKnowledgeLevel] = useState<'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED'>(
    user?.knowledgeLevel ?? 'BEGINNER',
  );
  const [profileSavedMsg, setProfileSavedMsg] = useState('');

  // Course / Lesson / Quiz State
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
    questionResults: Array<{
      questionId: string;
      selectedIndex: number | null;
      correctIndex: number;
      isCorrect: boolean;
    }>;
  } | null>(null);

  // Attendance & Tabs
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [tab, setTab] = useState<'courses' | 'results' | 'attendance' | 'upload'>('courses');
  const [activeCertificate, setActiveCertificate] = useState<CertificateData | null>(null);
  const [error, setError] = useState('');

  // Admin / Teacher Upload States
  const [newCourseTrack, setNewCourseTrack] = useState<CourseTrack>('MEZMUR');
  const [newCourseLevel, setNewCourseLevel] = useState<'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED'>('BEGINNER');
  const [newMinAge, setNewMinAge] = useState('5');
  const [newMaxAge, setNewMaxAge] = useState('18');
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newCourseTitleAm, setNewCourseTitleAm] = useState('');
  const [newCourseDesc, setNewCourseDesc] = useState('');
  const [newCourseDescAm, setNewCourseDescAm] = useState('');

  const [targetCourseId, setTargetCourseId] = useState('');
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonTitleAm, setLessonTitleAm] = useState('');
  const [lessonDuration, setLessonDuration] = useState('15');
  const [lessonScripture, setLessonScripture] = useState('Psalm 150');
  const [lessonContent, setLessonContent] = useState('');
  const [lessonContentAm, setLessonContentAm] = useState('');
  const [mediaFileName, setMediaFileName] = useState('');
  const [mediaDataUrl, setMediaDataUrl] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState('');

  const isStaff = Boolean(
    user && ['NATIONAL_ADMIN', 'DIOCESE_ADMIN', 'PARISH_ADMIN', 'TEACHER'].includes(user.role),
  );

  const loadCourses = (selectedTrack?: string, useProfileFilter = filterByMyProfile) => {
    const parsedAge = Number(ageInput);
    api
      .getCourses({
        track: selectedTrack && selectedTrack !== 'ALL' ? selectedTrack : undefined,
        age: useProfileFilter && Number.isFinite(parsedAge) && parsedAge > 0 ? parsedAge : undefined,
        level: useProfileFilter ? knowledgeLevel : undefined,
      })
      .then((res) => {
        setCourses(res.courses);
        if (!targetCourseId && res.courses[0]) {
          setTargetCourseId(res.courses[0].id);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    if (user?.age) setAgeInput(String(user.age));
    if (user?.knowledgeLevel) setKnowledgeLevel(user.knowledgeLevel);
  }, [user]);

  useEffect(() => {
    loadCourses(track, filterByMyProfile);
  }, [track, filterByMyProfile, user]);

  useEffect(() => {
    if (!user) return;
    if (tab === 'attendance') {
      api
        .getAttendance()
        .then((res) => setAttendance(res.attendance))
        .catch(() => {});
    } else if (tab === 'results') {
      api
        .getMySundaySchoolResults()
        .then((res) => setResults(res.results))
        .catch(() => {});
    }
  }, [user, tab]);

  const handleSaveProfileAndFilter = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSavedMsg('');
    setError('');
    try {
      const numericAge = Number(ageInput);
      if (user) {
        await api.updateMe({
          age: Number.isFinite(numericAge) && numericAge > 0 ? numericAge : undefined,
          knowledgeLevel,
        });
      }
      setFilterByMyProfile(true);
      loadCourses(track, true);
      setProfileSavedMsg(
        lang === 'am'
          ? 'ዕድሜዎ እና የዕውቀት ደረጃዎ ተቀምጧል — ለእርስዎ የተመረጡ ትምህርቶች ቀርበዋል።'
          : 'Age & knowledge level saved — showing courses tailored for you.',
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save learning profile');
    }
  };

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
      api.getMySundaySchoolResults().then((r) => setResults(r.results)).catch(() => {});
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Quiz submission failed');
    }
  };

  const handleMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setError(lang === 'am' ? 'ፋይሉ ከ4MB መብለጥ የለበትም።' : 'File must be smaller than 4 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setMediaFileName(file.name);
      setMediaDataUrl(typeof reader.result === 'string' ? reader.result : '');
    };
    reader.readAsDataURL(file);
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setUploadSuccess('');
    try {
      const minA = Number(newMinAge) || 5;
      const maxA = Number(newMaxAge) || 99;
      const ageGroup = maxA <= 11 ? 'CHILDREN' : maxA <= 18 ? 'YOUTH' : 'ALL_AGES';
      const created = await api.createSundaySchoolCourse({
        track: newCourseTrack,
        level: newCourseLevel,
        ageGroup,
        minAge: minA,
        maxAge: maxA,
        title: newCourseTitle,
        titleAm: newCourseTitleAm,
        description: newCourseDesc,
        descriptionAm: newCourseDescAm,
      });
      setTargetCourseId(created.course.id);
      setNewCourseTitle('');
      setNewCourseTitleAm('');
      setNewCourseDesc('');
      setNewCourseDescAm('');
      loadCourses(track, false);
      setUploadSuccess(
        lang === 'am' ? 'አዲስ ትምህርት በተሳካ ሁኔታ ተፈጥሯል!' : 'New Sunday School course created!',
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create course');
    }
  };

  const handleUploadLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setUploadSuccess('');
    try {
      await api.uploadSundaySchoolLesson(targetCourseId, {
        title: lessonTitle,
        titleAm: lessonTitleAm,
        durationMinutes: Number(lessonDuration) || 15,
        content: lessonContent,
        contentAm: lessonContentAm,
        scriptureReference: lessonScripture,
        mediaFileName: mediaFileName || undefined,
        mediaDataUrl: mediaDataUrl || undefined,
      });
      setLessonTitle('');
      setLessonTitleAm('');
      setLessonContent('');
      setLessonContentAm('');
      setMediaFileName('');
      setMediaDataUrl('');
      loadCourses(track, false);
      setUploadSuccess(
        lang === 'am'
          ? 'ትምህርቱ / መዝሙሩ በተሳካ ሁኔታ ተጭኗል!'
          : 'Lesson / Mezmur uploaded successfully!',
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not upload lesson/mezmur');
    }
  };

  const trackLabels: Record<string, { en: string; am: string }> = {
    ALL: { en: 'All Tracks', am: 'ሁሉም ትምህርቶች' },
    DOGMA: { en: 'Dogma (Aemade Mistir)', am: 'መሠረተ ሃይማኖት' },
    MEZMUR: { en: 'St. Yared Zema & Mezmur', am: 'ዜማ እና መዝሙር' },
    CHURCH_HISTORY: { en: 'Church History', am: 'የቤተ ክርስቲያን ታሪክ' },
    GEEZ: { en: 'Ge’ez Language', am: 'የግዕዝ ትምህርት' },
  };

  const levelLabels: Record<string, { en: string; am: string }> = {
    BEGINNER: { en: 'Beginner', am: 'ጀማሪ' },
    INTERMEDIATE: { en: 'Intermediate', am: 'መካከለኛ' },
    ADVANCED: { en: 'Advanced', am: 'ከፍተኛ' },
  };

  const activeLesson = courseDetail?.lessons.find((l) => l.id === activeLessonId) ?? null;

  return (
    <div className="container page-shell">
      <div className="page-header">
        <div>
          <h1>{lang === 'am' ? 'የሰንበት ትምህርት ቤት ዲጂታል ትምህርት' : 'Sunday School (Senbet Timhirt Bet) Education'}</h1>
          <p>
            {lang === 'am'
              ? 'በዕድሜዎ እና በዕውቀት ደረጃዎ የተዘጋጁ ትምህርቶችን ይማሩ፣ ፈተና ይውሰዱ እና ውጤትዎን ይመልከቱ።'
              : 'Personalized courses by age & knowledge level with lessons, quizzes, results, and mezmur audio.'}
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
            className={`btn btn-sm ${tab === 'results' ? 'btn-gold' : 'btn-outline'}`}
            onClick={() => setTab('results')}
          >
            <Trophy size={15} />
            <span>{lang === 'am' ? 'ውጤቶቼ' : 'My Results'}</span>
          </button>
          <button
            type="button"
            className={`btn btn-sm ${tab === 'attendance' ? 'btn-gold' : 'btn-outline'}`}
            onClick={() => setTab('attendance')}
          >
            <CalendarCheck2 size={15} />
            <span>{lang === 'am' ? 'የክፍል ክትትል' : 'Attendance'}</span>
          </button>
          {isStaff && (
            <button
              type="button"
              className={`btn btn-sm ${tab === 'upload' ? 'btn-gold' : 'btn-outline'}`}
              onClick={() => setTab('upload')}
            >
              <Upload size={15} />
              <span>{lang === 'am' ? 'ትምህርት እና መዝሙር ጫን' : 'Upload Lessons & Mezmurs'}</span>
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="alert-error" style={{ marginBottom: 16 }}>
          {error}
        </div>
      )}

      {tab === 'upload' && isStaff ? (
        <div className="two-col">
          {/* Upload Lesson / Mezmur to a Course */}
          <section className="card">
            <h2 className="card-title">
              <FileAudio size={20} />
              <span>{lang === 'am' ? 'አዲስ ትምህርት ወይም መዝሙር ይጫኑ' : 'Upload Lesson or Mezmur'}</span>
            </h2>

            {uploadSuccess && (
              <div className="alert-success" style={{ marginBottom: 12 }}>
                {uploadSuccess}
              </div>
            )}

            <form onSubmit={handleUploadLesson} className="form-grid">
              <div className="field">
                <label>{lang === 'am' ? 'ትምህርቱ የሚገባበት ኮርስ' : 'Target Course'}</label>
                <select
                  className="select"
                  value={targetCourseId}
                  onChange={(e) => setTargetCourseId(e.target.value)}
                  required
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {lang === 'am' ? c.titleAm : c.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>{lang === 'am' ? 'ርዕስ (Amharic)' : 'Lesson / Mezmur Title (Amharic)'}</label>
                <input
                  className="input"
                  value={lessonTitleAm}
                  onChange={(e) => setLessonTitleAm(e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label>{lang === 'am' ? 'ርዕስ (English)' : 'Lesson / Mezmur Title (English)'}</label>
                <input
                  className="input"
                  value={lessonTitle}
                  onChange={(e) => setLessonTitle(e.target.value)}
                  required
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div className="field">
                  <label>{lang === 'am' ? 'ቆይታ (ደቂቃ)' : 'Duration (Minutes)'}</label>
                  <input
                    className="input"
                    type="number"
                    min={1}
                    value={lessonDuration}
                    onChange={(e) => setLessonDuration(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label>{lang === 'am' ? 'የመጽሐፍ ቅዱስ ማጣቀሻ' : 'Scripture Reference'}</label>
                  <input
                    className="input"
                    value={lessonScripture}
                    onChange={(e) => setLessonScripture(e.target.value)}
                  />
                </div>
              </div>
              <div className="field">
                <label>{lang === 'am' ? 'የትምህርት / የመዝሙር ግጥም (Amharic)' : 'Content / Mezmur Lyrics (Amharic)'}</label>
                <textarea
                  className="textarea"
                  rows={3}
                  value={lessonContentAm}
                  onChange={(e) => setLessonContentAm(e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label>{lang === 'am' ? 'የትምህርት / የመዝሙር ግጥም (English)' : 'Content / Mezmur Lyrics (English)'}</label>
                <textarea
                  className="textarea"
                  rows={3}
                  value={lessonContent}
                  onChange={(e) => setLessonContent(e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label>{lang === 'am' ? 'የመዝሙር ድምፅ (MP3) ወይም PDF ፋይል (አማራጭ)' : 'Mezmur Audio (MP3) or Study PDF (Optional)'}</label>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    padding: '10px 14px',
                    borderRadius: 12,
                    border: '1.5px dashed var(--green-accent)',
                    background: 'var(--cream-50)',
                    cursor: 'pointer',
                    fontSize: '0.84rem',
                    fontWeight: 700,
                  }}
                >
                  <Upload size={16} color="var(--green-accent)" />
                  <span>{mediaFileName || (lang === 'am' ? 'MP3 / PDF / ምስል ይምረጡ' : 'Choose Audio / PDF / Image')}</span>
                  <input
                    type="file"
                    accept="audio/*,application/pdf,image/*"
                    onChange={handleMediaUpload}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>
              <button type="submit" className="btn btn-gold">
                <Upload size={16} />
                <span>{lang === 'am' ? 'ትምህርቱን / መዝሙሩን ጫን' : 'Publish Lesson / Mezmur'}</span>
              </button>
            </form>
          </section>

          {/* Create New Age-Targeted Course */}
          <section className="card">
            <h2 className="card-title">
              <PlusCircle size={20} />
              <span>{lang === 'am' ? 'አዲስ ኮርስ ፍጠር (በዕድሜና በደረጃ)' : 'Create New Age-Targeted Course'}</span>
            </h2>
            <form onSubmit={handleCreateCourse} className="form-grid">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div className="field">
                  <label>{lang === 'am' ? 'ዘርፍ' : 'Track'}</label>
                  <select
                    className="select"
                    value={newCourseTrack}
                    onChange={(e) => setNewCourseTrack(e.target.value as CourseTrack)}
                  >
                    <option value="DOGMA">{trackLabels.DOGMA[lang]}</option>
                    <option value="MEZMUR">{trackLabels.MEZMUR[lang]}</option>
                    <option value="CHURCH_HISTORY">{trackLabels.CHURCH_HISTORY[lang]}</option>
                    <option value="GEEZ">{trackLabels.GEEZ[lang]}</option>
                  </select>
                </div>
                <div className="field">
                  <label>{lang === 'am' ? 'የዕውቀት ደረጃ' : 'Knowledge Level'}</label>
                  <select
                    className="select"
                    value={newCourseLevel}
                    onChange={(e) =>
                      setNewCourseLevel(e.target.value as 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED')
                    }
                  >
                    <option value="BEGINNER">{levelLabels.BEGINNER[lang]}</option>
                    <option value="INTERMEDIATE">{levelLabels.INTERMEDIATE[lang]}</option>
                    <option value="ADVANCED">{levelLabels.ADVANCED[lang]}</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div className="field">
                  <label>{lang === 'am' ? 'ዝቅተኛ ዕድሜ' : 'Min Age'}</label>
                  <input
                    className="input"
                    type="number"
                    min={4}
                    max={99}
                    value={newMinAge}
                    onChange={(e) => setNewMinAge(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label>{lang === 'am' ? 'ከፍተኛ ዕድሜ' : 'Max Age'}</label>
                  <input
                    className="input"
                    type="number"
                    min={4}
                    max={99}
                    value={newMaxAge}
                    onChange={(e) => setNewMaxAge(e.target.value)}
                  />
                </div>
              </div>

              <div className="field">
                <label>{lang === 'am' ? 'የኮርስ ስም (Amharic)' : 'Course Title (Amharic)'}</label>
                <input
                  className="input"
                  value={newCourseTitleAm}
                  onChange={(e) => setNewCourseTitleAm(e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label>{lang === 'am' ? 'የኮርስ ስም (English)' : 'Course Title (English)'}</label>
                <input
                  className="input"
                  value={newCourseTitle}
                  onChange={(e) => setNewCourseTitle(e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label>{lang === 'am' ? 'መግለጫ (Amharic)' : 'Description (Amharic)'}</label>
                <textarea
                  className="textarea"
                  rows={2}
                  value={newCourseDescAm}
                  onChange={(e) => setNewCourseDescAm(e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label>{lang === 'am' ? 'መግለጫ (English)' : 'Description (English)'}</label>
                <textarea
                  className="textarea"
                  rows={2}
                  value={newCourseDesc}
                  onChange={(e) => setNewCourseDesc(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn btn-green">
                <PlusCircle size={16} />
                <span>{lang === 'am' ? 'አዲስ ኮርስ ፍጠር' : 'Create Course'}</span>
              </button>
            </form>
          </section>
        </div>
      ) : tab === 'results' ? (
        <section className="card">
          <h2 className="card-title">
            <Trophy size={20} />
            <span>{lang === 'am' ? 'የተማሪ ውጤቶች እና የምስክር ወረቀቶች' : 'My Course Results & Certificates'}</span>
          </h2>
          {results.length === 0 ? (
            <p style={{ color: 'var(--ink-500)' }}>
              {lang === 'am'
                ? 'እስካሁን የወሰዱት ትምህርት ወይም ፈተና የለም። ትምህርት ይምረጡና ፈተናውን ይውሰዱ!'
                : 'You have not completed any courses or quizzes yet. Enroll in a course to see your results here!'}
            </p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>{lang === 'am' ? 'ትምህርት' : 'Course'}</th>
                    <th>{lang === 'am' ? 'ሂደት' : 'Progress'}</th>
                    <th>{lang === 'am' ? 'የፈተና ውጤት' : 'Quiz Score'}</th>
                    <th>{lang === 'am' ? 'ሁኔታ' : 'Status'}</th>
                    <th>{lang === 'am' ? 'የምስክር ወረቀት' : 'Certificate'}</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((r) => (
                    <tr key={r.enrollmentId}>
                      <td>
                        <strong>{lang === 'am' ? r.courseTitleAm : r.courseTitle}</strong>
                        <div style={{ fontSize: '0.75rem', color: 'var(--ink-500)' }}>
                          {trackLabels[r.track]?.[lang]} · {levelLabels[r.level]?.[lang]}
                        </div>
                      </td>
                      <td>
                        <strong>{r.progressPercent}%</strong>
                      </td>
                      <td>
                        <strong>{r.quizScore !== null ? `${r.quizScore}%` : '—'}</strong>
                      </td>
                      <td>
                        {r.quizScore === null ? (
                          <span className="badge badge-gold">
                            {lang === 'am' ? 'በመማር ላይ' : 'In Progress'}
                          </span>
                        ) : r.passed ? (
                          <span className="badge badge-green">
                            {lang === 'am' ? '✓ አልፈዋል' : '✓ Passed'}
                          </span>
                        ) : (
                          <span className="badge badge-gold">
                            {lang === 'am' ? 'እንደገና ይሞክሩ' : 'Needs Review'}
                          </span>
                        )}
                      </td>
                      <td style={{ fontFamily: 'monospace', fontWeight: 700 }}>
                        {r.certificateCode ? (
                          <button
                            type="button"
                            className="btn btn-gold btn-sm"
                            onClick={() =>
                              setActiveCertificate({
                                certificateCode: r.certificateCode!,
                                studentName: user?.fullName || 'Student',
                                courseTitle: r.courseTitle,
                                courseTitleAm: r.courseTitleAm,
                                quizScore: r.quizScore,
                                completedAt: r.completedAt,
                              })
                            }
                          >
                            <Award size={14} />
                            <span>{lang === 'am' ? 'ክፈት / አውርድ' : 'Open / Download'}</span>
                          </button>
                        ) : (
                          '—'
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ) : tab === 'attendance' ? (
        <section className="card">
          <h2 className="card-title">
            <CalendarCheck2 size={20} />
            <span>
              {isStaff
                ? lang === 'am'
                  ? 'የሰንበት ት/ቤት የተማሪዎች ክትትል'
                  : 'Sunday School Attendance Log'
                : lang === 'am'
                  ? 'የእኔ የሰንበት ት/ቤት ክትትል'
                  : 'My Sunday School Attendance'}
            </span>
          </h2>
          {attendance.length === 0 ? (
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
                  {courseDetail.enrollment.quizScore !== null && courseDetail.enrollment.quizScore !== undefined && (
                    <div style={{ marginTop: 8, fontSize: '0.82rem', fontWeight: 700, color: 'var(--green-accent)' }}>
                      {lang === 'am' ? 'የፈተና ውጤት፦ ' : 'Quiz Score: '}
                      {courseDetail.enrollment.quizScore}%
                    </div>
                  )}
                  {courseDetail.enrollment.certificateCode && (
                    <div
                      style={{
                        marginTop: 10,
                        padding: '10px 12px',
                        borderRadius: 10,
                        background: 'var(--green-100)',
                        color: 'var(--heading-accent)',
                        fontSize: '0.82rem',
                        fontWeight: 700,
                        display: 'grid',
                        gap: 8,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Award size={16} />
                        <span>
                          {tr('certificateEarned')}: {courseDetail.enrollment.certificateCode}
                        </span>
                      </div>
                      <button
                        type="button"
                        className="btn btn-gold btn-sm"
                        onClick={() =>
                          setActiveCertificate({
                            certificateCode: courseDetail.enrollment!.certificateCode!,
                            studentName: user?.fullName || 'Student',
                            courseTitle: courseDetail.course.title,
                            courseTitleAm: courseDetail.course.titleAm,
                            quizScore: courseDetail.enrollment!.quizScore ?? null,
                            completedAt: courseDetail.enrollment!.completedAt ?? null,
                          })
                        }
                      >
                        <Award size={14} />
                        <span>{lang === 'am' ? 'የምስክር ወረቀት ክፈት / አውርድ' : 'Open / Download Certificate'}</span>
                      </button>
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
                      <div style={{ marginTop: 8 }}>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => setTab('results')}
                        >
                          <Trophy size={14} />
                          <span>{lang === 'am' ? 'ውጤቶቼን ይመልከቱ' : 'View My Results'}</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {courseDetail.quiz.map((q, idx) => {
                    const opts = lang === 'am' && q.optionsAm?.length ? q.optionsAm : q.options;
                    const qFeedback = quizResult?.questionResults?.find((r) => r.questionId === q.id);
                    return (
                      <div
                        key={q.id}
                        style={{
                          padding: 14,
                          borderRadius: 12,
                          background: 'var(--cream-50)',
                          border: qFeedback
                            ? qFeedback.isCorrect
                              ? '2px solid #1ea364'
                              : '2px solid #d32f2f'
                            : '1px solid var(--border-soft)',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, marginBottom: 10 }}>
                          <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>
                            {idx + 1}. {lang === 'am' ? q.questionAm : q.question}
                          </div>
                          {qFeedback && (
                            <span
                              className="badge"
                              style={{
                                flexShrink: 0,
                                background: qFeedback.isCorrect ? 'var(--green-100)' : '#fdecec',
                                color: qFeedback.isCorrect ? 'var(--green-accent)' : '#b71c1c',
                              }}
                            >
                              {qFeedback.isCorrect
                                ? lang === 'am'
                                  ? '✓ ትክክል'
                                  : '✓ Correct'
                                : lang === 'am'
                                  ? '✗ ተሳስተዋል'
                                  : '✗ Incorrect'}
                            </span>
                          )}
                        </div>
                        <div style={{ display: 'grid', gap: 6 }}>
                          {opts.map((opt, optIdx) => {
                            const isSelected = answers[q.id] === optIdx;
                            const isCorrectOpt = qFeedback && qFeedback.correctIndex === optIdx;
                            const isWrongChosen = qFeedback && !qFeedback.isCorrect && qFeedback.selectedIndex === optIdx;
                            return (
                              <label
                                key={optIdx}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  gap: 8,
                                  cursor: 'pointer',
                                  fontSize: '0.86rem',
                                  padding: '7px 10px',
                                  borderRadius: 8,
                                  border: isWrongChosen
                                    ? '1px solid #d32f2f'
                                    : isCorrectOpt
                                      ? '1px solid #1ea364'
                                      : '1px solid transparent',
                                  background: isWrongChosen
                                    ? 'rgba(211, 47, 47, 0.14)'
                                    : isCorrectOpt
                                      ? 'var(--green-100)'
                                      : isSelected
                                        ? 'var(--green-100)'
                                        : 'transparent',
                                }}
                              >
                                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                  <input
                                    type="radio"
                                    name={q.id}
                                    checked={isSelected}
                                    onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                                    required
                                  />
                                  <span>{opt}</span>
                                </span>
                                {isCorrectOpt && (
                                  <strong style={{ fontSize: '0.74rem', color: 'var(--green-accent)' }}>
                                    {lang === 'am' ? 'ትክክለኛ መልስ' : 'Correct Answer'}
                                  </strong>
                                )}
                              </label>
                            );
                          })}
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

                  {activeLesson.mediaDataUrl && (
                    <div
                      style={{
                        padding: 12,
                        borderRadius: 12,
                        background: 'var(--green-100)',
                        marginBottom: 16,
                      }}
                    >
                      <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--heading-accent)', marginBottom: 8 }}>
                        <FileAudio size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
                        {activeLesson.mediaFileName || 'Attached Media'}
                      </div>
                      {activeLesson.mediaDataUrl.startsWith('data:audio/') ? (
                        <audio controls src={activeLesson.mediaDataUrl} style={{ width: '100%' }} />
                      ) : (
                        <a
                          href={activeLesson.mediaDataUrl}
                          download={activeLesson.mediaFileName || 'lesson-resource'}
                          className="btn btn-outline btn-sm"
                        >
                          {lang === 'am' ? 'ፋይሉን አውርድ' : 'Download Study Resource'}
                        </a>
                      )}
                    </div>
                  )}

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
          {/* Student Age & Knowledge Level Intake Card */}
          <section className="card" style={{ marginBottom: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
              <h2 className="card-title" style={{ margin: 0 }}>
                <UserCheck size={20} />
                <span>
                  {lang === 'am'
                    ? 'ዕድሜዎን እና የዕውቀት ደረጃዎን ያስገቡ (በዕድሜ የተመደበ ትምህርት)'
                    : 'Your Age & Spiritual Knowledge Level'}
                </span>
              </h2>
              {filterByMyProfile && (
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    setFilterByMyProfile(false);
                    setProfileSavedMsg('');
                  }}
                >
                  {lang === 'am' ? 'ሁሉንም ትምህርቶች አሳይ' : 'Show All Courses'}
                </button>
              )}
            </div>

            {profileSavedMsg && (
              <div className="alert-success" style={{ marginBottom: 12 }}>
                {profileSavedMsg}
              </div>
            )}

            <form
              onSubmit={handleSaveProfileAndFilter}
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                gap: 12,
                alignItems: 'end',
              }}
            >
              <div className="field">
                <label>{lang === 'am' ? 'ዕድሜ (ዓመት)' : 'Your Age (Years)'}</label>
                <input
                  className="input"
                  type="number"
                  min={4}
                  max={100}
                  value={ageInput}
                  onChange={(e) => setAgeInput(e.target.value)}
                  placeholder={lang === 'am' ? 'ለምሳሌ 14' : 'e.g. 14'}
                  required
                />
              </div>

              <div className="field">
                <label>{lang === 'am' ? 'የዕውቀት ደረጃ' : 'Knowledge Level'}</label>
                <select
                  className="select"
                  value={knowledgeLevel}
                  onChange={(e) =>
                    setKnowledgeLevel(e.target.value as 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED')
                  }
                >
                  <option value="BEGINNER">{levelLabels.BEGINNER[lang]}</option>
                  <option value="INTERMEDIATE">{levelLabels.INTERMEDIATE[lang]}</option>
                  <option value="ADVANCED">{levelLabels.ADVANCED[lang]}</option>
                </select>
              </div>

              <button type="submit" className="btn btn-gold">
                {lang === 'am' ? 'በዕድሜዬ የተመደበውን አሳይ' : 'Show Courses for My Age & Level'}
              </button>
            </form>
          </section>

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
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                  <span className="badge badge-gold">
                    {lang === 'am' ? trackLabels[crs.track]?.am : trackLabels[crs.track]?.en}
                  </span>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <span className="badge badge-green">
                      {lang === 'am' ? `${crs.minAge ?? 5}–${crs.maxAge ?? 99} ዓመት` : `Ages ${crs.minAge ?? 5}–${crs.maxAge ?? 99}`}
                    </span>
                    <span className="badge badge-green">{levelLabels[crs.level]?.[lang] || crs.level}</span>
                  </div>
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
      <CertificateModal
        certificate={activeCertificate}
        onClose={() => setActiveCertificate(null)}
      />
    </div>
  );
}
