import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import type {
  Announcement,
  AttendanceRecord,
  CharityCampaign,
  CharityDonation,
  Contribution,
  ContributionType,
  Course,
  Diocese,
  Enrollment,
  LanguageCode,
  Lesson,
  Parish,
  PaymentMethod,
  QuizQuestion,
  User,
} from '@eotc/shared';

const TOKEN_KEY = 'alegnta_mobile_jwt';

export function resolveApiBaseUrl(): string {
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const host = hostUri.split(':')[0];
    if (host) {
      if (Platform.OS === 'android' && (host === 'localhost' || host === '127.0.0.1')) {
        return 'http://10.0.2.2:4000/api';
      }
      return `http://${host}:4000/api`;
    }
  }
  return Platform.OS === 'android' ? 'http://10.0.2.2:4000/api' : 'http://localhost:4000/api';
}

export async function getStoredToken(): Promise<string | null> {
  return AsyncStorage.getItem(TOKEN_KEY);
}

export async function setStoredToken(token: string | null): Promise<void> {
  if (token) {
    await AsyncStorage.setItem(TOKEN_KEY, token);
  } else {
    await AsyncStorage.removeItem(TOKEN_KEY);
  }
}

async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const baseUrl = resolveApiBaseUrl();
  const token = await getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${baseUrl}${path}`, { ...options, headers });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const mobileApi = {
  login: (email: string, password: string) =>
    apiFetch<{ token: string; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (payload: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    parishId?: string;
    preferredLanguage?: LanguageCode;
  }) =>
    apiFetch<{ token: string; user: User }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  me: () => apiFetch<{ user: User }>('/auth/me'),

  updateMe: (payload: { preferredLanguage?: LanguageCode }) =>
    apiFetch<{ user: User }>('/auth/me', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  getDioceses: () => apiFetch<{ dioceses: Diocese[] }>('/churches/dioceses'),
  getParishes: () => apiFetch<{ parishes: Parish[] }>('/churches/parishes'),
  getAnnouncements: () => apiFetch<{ announcements: Announcement[] }>('/churches/announcements'),

  getMyContributions: () =>
    apiFetch<{
      contributions: Contribution[];
      summary: {
        totalTitheEtb: number;
        totalOfferingEtb: number;
        currentMonthTitheEtb: number;
        titheMonthsCount: number;
      };
    }>('/contributions/my'),

  createContribution: (payload: {
    parishId: string;
    type: ContributionType;
    amountEtb: number;
    paymentMethod: PaymentMethod;
    vowPurpose?: string;
    notes?: string;
    payerPhone?: string;
  }) =>
    apiFetch<{ contribution: Contribution }>('/contributions', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getCampaigns: (category?: string) =>
    apiFetch<{ campaigns: CharityCampaign[] }>(
      category ? `/charity/campaigns?category=${encodeURIComponent(category)}` : '/charity/campaigns',
    ),

  donateToCampaign: (
    campaignId: string,
    payload: { amountEtb: number; paymentMethod: PaymentMethod; donorName?: string; message?: string },
  ) =>
    apiFetch<{ donation: CharityDonation; campaignTitle: string; raisedAmountEtb: number }>(
      `/charity/campaigns/${encodeURIComponent(campaignId)}/donate`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    ),

  getCourses: (track?: string) =>
    apiFetch<{ courses: Course[] }>(
      track ? `/sunday-school/courses?track=${encodeURIComponent(track)}` : '/sunday-school/courses',
    ),

  getCourseDetail: (courseId: string) =>
    apiFetch<{
      course: Course;
      lessons: Lesson[];
      quiz: Array<Omit<QuizQuestion, 'correctIndex'>>;
      enrollment: Enrollment | null;
    }>(`/sunday-school/courses/${encodeURIComponent(courseId)}`),

  enrollCourse: (courseId: string) =>
    apiFetch<{ enrollment: Enrollment }>(
      `/sunday-school/courses/${encodeURIComponent(courseId)}/enroll`,
      { method: 'POST' },
    ),

  completeLesson: (lessonId: string) =>
    apiFetch<{ enrollment: Enrollment }>(
      `/sunday-school/lessons/${encodeURIComponent(lessonId)}/complete`,
      { method: 'POST' },
    ),

  submitQuiz: (courseId: string, answers: Record<string, number>) =>
    apiFetch<{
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
      enrollment: Enrollment;
    }>(`/sunday-school/courses/${encodeURIComponent(courseId)}/quiz`, {
      method: 'POST',
      body: JSON.stringify({ answers }),
    }),

  getAttendance: () => apiFetch<{ attendance: AttendanceRecord[] }>('/sunday-school/attendance'),
};
