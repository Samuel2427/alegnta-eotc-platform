import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Course, Enrollment, Lesson, QuizQuestion } from '@eotc/shared';
import { useMobileApp } from '../context/MobileAppContext';
import { mobileApi } from '../lib/api';

export function SundaySchoolScreen() {
  const { lang, tr, palette } = useMobileApp();
  const [courses, setCourses] = useState<Course[]>([]);
  const [detail, setDetail] = useState<{
    course: Course;
    lessons: Lesson[];
    quiz: Array<Omit<QuizQuestion, 'correctIndex'>>;
    enrollment: Enrollment | null;
  } | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [quizMsg, setQuizMsg] = useState('');
  const [questionResults, setQuestionResults] = useState<
    Array<{ questionId: string; selectedIndex: number | null; correctIndex: number; isCorrect: boolean }>
  >([]);

  const loadCourses = () => {
    mobileApi.getCourses().then((r) => setCourses(r.courses)).catch(() => {});
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const openCourse = async (id: string) => {
    setQuizMsg('');
    setQuestionResults([]);
    setAnswers({});
    const res = await mobileApi.getCourseDetail(id);
    setDetail(res);
  };

  const handleCompleteLesson = async (lessonId: string) => {
    await mobileApi.completeLesson(lessonId);
    if (detail) await openCourse(detail.course.id);
    loadCourses();
  };

  const handleSubmitQuiz = async () => {
    if (!detail) return;
    const res = await mobileApi.submitQuiz(detail.course.id, answers);
    setQuestionResults(res.questionResults || []);
    setQuizMsg(
      `${res.correctCount}/${res.totalQuestions} (${res.scorePercent}%) — ${
        res.passed
          ? lang === 'am'
            ? 'በብቃት አልፈዋል!'
            : 'Passed!'
          : lang === 'am'
            ? 'እንደገና ይሞክሩ'
            : 'Try again'
      }`,
    );
    await openCourse(detail.course.id);
    loadCourses();
  };

  if (detail) {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: palette.bg }} contentContainerStyle={{ padding: 16, gap: 14 }}>
        <Pressable
          onPress={() => setDetail(null)}
          style={[styles.backBtn, { backgroundColor: palette.card, borderColor: palette.border }]}
        >
          <Text style={{ color: palette.heading, fontWeight: '700' }}>
            ← {lang === 'am' ? 'ወደ ትምህርቶች ተመለስ' : 'Back to Courses'}
          </Text>
        </Pressable>

        <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
          <Text style={{ fontSize: 18, fontWeight: '800', color: palette.heading, marginBottom: 4 }}>
            {lang === 'am' ? detail.course.titleAm : detail.course.title}
          </Text>
          <Text style={{ fontSize: 13, color: palette.textMuted, marginBottom: 8 }}>
            {detail.course.instructorName}
          </Text>
          {detail.enrollment?.certificateCode && (
            <View style={[styles.certBox, { backgroundColor: palette.badgeGreenBg }]}>
              <Text style={{ color: palette.badgeGreenText, fontWeight: '800', fontSize: 13 }}>
                🎓 {tr('certificateEarned')}: {detail.enrollment.certificateCode}
              </Text>
            </View>
          )}
        </View>

        {detail.lessons.map((les) => (
          <View key={les.id} style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
            <Text style={{ fontSize: 15, fontWeight: '800', color: palette.heading, marginBottom: 6 }}>
              {les.orderIndex}. {lang === 'am' ? les.titleAm : les.title}
            </Text>
            <Text style={{ fontSize: 13.5, color: palette.text, lineHeight: 21, marginBottom: 10 }}>
              {lang === 'am' ? les.contentAm : les.content}
            </Text>
            <Text style={{ fontSize: 12, color: palette.badgeGoldText, fontWeight: '700', marginBottom: 10 }}>
              {les.scriptureReference}
            </Text>
            <Pressable
              onPress={() => handleCompleteLesson(les.id)}
              style={[
                styles.actionBtn,
                { backgroundColor: les.completed ? palette.badgeGreenBg : palette.greenBtn },
              ]}
            >
              <Text
                style={{
                  color: les.completed ? palette.badgeGreenText : palette.greenBtnText,
                  fontWeight: '800',
                  fontSize: 13,
                }}
              >
                {les.completed
                  ? lang === 'am'
                    ? '✓ ተጠናቋል'
                    : '✓ Completed'
                  : tr('markComplete')}
              </Text>
            </Pressable>
          </View>
        ))}

        {detail.quiz.length > 0 && (
          <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
            <Text style={{ fontSize: 16, fontWeight: '800', color: palette.heading, marginBottom: 10 }}>
              {tr('takeQuiz')}
            </Text>
            {quizMsg ? (
              <View style={[styles.certBox, { backgroundColor: palette.badgeGoldBg, marginBottom: 10 }]}>
                <Text style={{ color: palette.badgeGoldText, fontWeight: '800' }}>{quizMsg}</Text>
              </View>
            ) : null}
            {detail.quiz.map((q, idx) => {
              const opts = lang === 'am' && q.optionsAm?.length ? q.optionsAm : q.options;
              const qFeedback = questionResults.find((r) => r.questionId === q.id);
              return (
                <View key={q.id} style={{ marginBottom: 12 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, gap: 8 }}>
                    <Text style={{ color: palette.text, fontWeight: '700', flex: 1 }}>
                      {idx + 1}. {lang === 'am' ? q.questionAm : q.question}
                    </Text>
                    {qFeedback && (
                      <Text
                        style={{
                          fontSize: 11.5,
                          fontWeight: '800',
                          color: qFeedback.isCorrect ? palette.badgeGreenText : '#D32F2F',
                        }}
                      >
                        {qFeedback.isCorrect
                          ? lang === 'am'
                            ? '✓ ትክክል'
                            : '✓ Correct'
                          : lang === 'am'
                            ? '✗ ተሳስተዋል'
                            : '✗ Wrong'}
                      </Text>
                    )}
                  </View>
                  {opts.map((opt, optIdx) => {
                    const selected = answers[q.id] === optIdx;
                    const isWrongChosen = qFeedback && !qFeedback.isCorrect && qFeedback.selectedIndex === optIdx;
                    const isCorrectOpt = qFeedback && qFeedback.correctIndex === optIdx;
                    return (
                      <Pressable
                        key={optIdx}
                        onPress={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                        style={[
                          styles.optRow,
                          {
                            backgroundColor: isWrongChosen
                              ? 'rgba(211, 47, 47, 0.16)'
                              : isCorrectOpt || selected
                                ? palette.badgeGreenBg
                                : palette.softSurface,
                            borderColor: isWrongChosen
                              ? '#D32F2F'
                              : isCorrectOpt || selected
                                ? palette.greenBtn
                                : palette.border,
                          },
                        ]}
                      >
                        <Text
                          style={{
                            color: isWrongChosen
                              ? '#D32F2F'
                              : isCorrectOpt || selected
                                ? palette.badgeGreenText
                                : palette.text,
                            fontSize: 13,
                          }}
                        >
                          {opt}
                          {isCorrectOpt ? (lang === 'am' ? ' (ትክክለኛ መልስ)' : ' (Correct)') : ''}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              );
            })}
            <Pressable onPress={handleSubmitQuiz} style={[styles.actionBtn, { backgroundColor: palette.goldBtn }]}>
              <Text style={{ color: palette.goldBtnText, fontWeight: '800' }}>{tr('submitQuiz')}</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    );
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: palette.bg }} contentContainerStyle={{ padding: 16, gap: 14 }}>
      <View style={styles.banner}>
        <Text style={styles.bannerTitle}>
          {lang === 'am' ? 'የሰንበት ትምህርት ቤት' : 'Sunday School (Senbet Timhirt Bet)'}
        </Text>
        <Text style={styles.bannerSub}>
          {lang === 'am'
            ? 'መሠረተ ሃይማኖት፣ ዜማ፣ የቤተ ክርስቲያን ታሪክ እና ግዕዝ'
            : 'Dogma, St. Yared Zema, Church History & Ge’ez'}
        </Text>
      </View>

      {courses.map((crs) => (
        <View key={crs.id} style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
          <Text style={{ fontSize: 16, fontWeight: '800', color: palette.heading, marginBottom: 6 }}>
            {lang === 'am' ? crs.titleAm : crs.title}
          </Text>
          <Text style={{ fontSize: 13, color: palette.textMuted, lineHeight: 19, marginBottom: 10 }}>
            {lang === 'am' ? crs.descriptionAm : crs.description}
          </Text>
          <Text style={{ fontSize: 12, color: palette.text, fontWeight: '700', marginBottom: 10 }}>
            {crs.instructorName} · {crs.lessonCount ?? 0} {lang === 'am' ? 'ምዕራፎች' : 'Lessons'}
          </Text>
          <Pressable
            onPress={() => openCourse(crs.id)}
            style={[styles.actionBtn, { backgroundColor: palette.greenBtn }]}
          >
            <Text style={{ color: palette.greenBtnText, fontWeight: '800', fontSize: 14 }}>
              {crs.enrollment ? tr('continueLearning') : tr('enrollCourse')}
            </Text>
          </Pressable>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  banner: { backgroundColor: '#0E5B37', borderRadius: 18, padding: 18 },
  bannerTitle: { color: '#FFFFFF', fontSize: 20, fontWeight: '800', marginBottom: 4 },
  bannerSub: { color: 'rgba(255,255,255,0.88)', fontSize: 13 },
  card: { borderRadius: 18, padding: 16, borderWidth: 1 },
  backBtn: { alignSelf: 'flex-start', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1 },
  certBox: { padding: 10, borderRadius: 10 },
  actionBtn: { borderRadius: 999, paddingVertical: 11, alignItems: 'center' },
  optRow: { borderWidth: 1, borderRadius: 10, padding: 10, marginBottom: 6 },
});
