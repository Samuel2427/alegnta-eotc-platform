import type {
  Announcement,
  AttendanceRecord,
  CharityCampaign,
  CharityDisbursement,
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
  PlatformAnalytics,
  QuizQuestion,
  StudentResult,
  User,
} from '@eotc/shared';

const TOKEN_STORAGE_KEY = 'alegnta_jwt_token';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`/api${path}`, { ...options, headers });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  // Auth
  login: (email: string, password: string) =>
    apiFetch<{ token: string; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (payload: {
    fullName: string;
    fullNameAm?: string;
    email: string;
    phone: string;
    password: string;
    parishId?: string;
    preferredLanguage?: LanguageCode;
    monthlyTitheCommitmentEtb?: number;
  }) =>
    apiFetch<{ token: string; user: User }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  me: () => apiFetch<{ user: User }>('/auth/me'),

  updateMe: (payload: {
    preferredLanguage?: LanguageCode;
    parishId?: string;
    monthlyTitheCommitmentEtb?: number;
    age?: number;
    knowledgeLevel?: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  }) =>
    apiFetch<{ user: User }>('/auth/me', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  // Churches & News
  getDioceses: () => apiFetch<{ dioceses: Diocese[] }>('/churches/dioceses'),
  getParishes: (dioceseId?: string) =>
    apiFetch<{ parishes: Parish[] }>(
      dioceseId ? `/churches/parishes?dioceseId=${encodeURIComponent(dioceseId)}` : '/churches/parishes',
    ),
  getAnnouncements: () => apiFetch<{ announcements: Announcement[] }>('/churches/announcements'),

  // Contributions (Tithe & Offerings)
  getMyContributions: () =>
    apiFetch<{
      contributions: Contribution[];
      summary: {
        totalTitheEtb: number;
        totalOfferingEtb: number;
        currentMonthTitheEtb: number;
        titheMonthsCount: number;
      };
      currentMonthKey: string;
    }>('/contributions/my'),

  getLedger: (parishId?: string) =>
    apiFetch<{ ledger: Contribution[] }>(
      parishId ? `/contributions/ledger?parishId=${encodeURIComponent(parishId)}` : '/contributions/ledger',
    ),

  createContribution: (payload: {
    parishId: string;
    type: ContributionType;
    amountEtb: number;
    paymentMethod: PaymentMethod;
    vowPurpose?: string;
    notes?: string;
    payerPhone?: string;
    proofFileName?: string;
    proofDataUrl?: string;
  }) =>
    apiFetch<{ contribution: Contribution }>('/contributions', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  verifyReceipt: (receiptCode: string) =>
    apiFetch<{
      verified: boolean;
      kind: 'CONTRIBUTION' | 'CHARITY_DONATION';
      record: Record<string, unknown>;
    }>(`/contributions/verify/${encodeURIComponent(receiptCode)}`),

  // Payments (Chapa / Telebirr Push)
  getPaymentConfig: () =>
    apiFetch<{ chapaConfigured: boolean; mode: 'LIVE_CHAPA' | 'SANDBOX' }>('/payments/config'),

  initiateChapaPayment: (payload: {
    kind: 'CONTRIBUTION' | 'CHARITY';
    parishId?: string;
    campaignId?: string;
    type?: ContributionType;
    amountEtb: number;
    paymentMethod: PaymentMethod;
    phone?: string;
    vowPurpose?: string;
    notes?: string;
    proofFileName?: string;
    proofDataUrl?: string;
  }) =>
    apiFetch<{
      mode: 'LIVE_CHAPA' | 'SANDBOX';
      txRef: string;
      receiptCode: string;
      phone: string | null;
      checkoutUrl: string | null;
      message: string;
    }>('/payments/chapa/initiate', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  verifyChapaPayment: (txRef: string) =>
    apiFetch<{
      verified: boolean;
      kind: 'CONTRIBUTION' | 'CHARITY_DONATION';
      record: Record<string, unknown>;
    }>(`/payments/chapa/verify/${encodeURIComponent(txRef)}`, {
      method: 'POST',
    }),

  // Charity
  getCampaigns: (category?: string) =>
    apiFetch<{ campaigns: CharityCampaign[]; disbursements: CharityDisbursement[] }>(
      category ? `/charity/campaigns?category=${encodeURIComponent(category)}` : '/charity/campaigns',
    ),

  donateToCampaign: (
    campaignId: string,
    payload: {
      amountEtb: number;
      paymentMethod: PaymentMethod;
      donorName?: string;
      message?: string;
      proofFileName?: string;
      proofDataUrl?: string;
    },
  ) =>
    apiFetch<{ donation: CharityDonation; campaignTitle: string; raisedAmountEtb: number }>(
      `/charity/campaigns/${encodeURIComponent(campaignId)}/donate`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    ),

  disburseCampaignFunds: (
    campaignId: string,
    payload: { amountEtb: number; recipientGroup: string; purpose: string; referenceDoc?: string },
  ) =>
    apiFetch<{ disbursement: CharityDisbursement }>(
      `/charity/campaigns/${encodeURIComponent(campaignId)}/disburse`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    ),

  createCampaign: (payload: {
    title: string;
    titleAm: string;
    description: string;
    descriptionAm: string;
    category: string;
    targetAmountEtb: number;
    beneficiaryCount: number;
    parishId?: string;
  }) =>
    apiFetch<{ campaign: CharityCampaign }>('/charity/campaigns', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Sunday School
  getCourses: (params?: { track?: string; age?: number; level?: string }) => {
    const q = new URLSearchParams();
    if (params?.track) q.set('track', params.track);
    if (params?.age) q.set('age', String(params.age));
    if (params?.level) q.set('level', params.level);
    const qs = q.toString();
    return apiFetch<{ courses: Course[] }>(`/sunday-school/courses${qs ? `?${qs}` : ''}`);
  },

  getMySundaySchoolResults: () =>
    apiFetch<{ results: StudentResult[] }>('/sunday-school/my-results'),

  verifyCertificate: (certificateCode: string) =>
    apiFetch<{
      verified: boolean;
      issuedBy: string;
      certificate: {
        certificateCode: string;
        quizScore: number;
        completedAt: string | null;
        studentName: string;
        studentNameAm?: string | null;
        courseTitle: string;
        courseTitleAm: string;
        track: string;
        level: string;
        instructorName: string;
        parishName?: string | null;
      };
    }>(`/sunday-school/certificates/verify/${encodeURIComponent(certificateCode)}`),

  createSundaySchoolCourse: (payload: {
    track: string;
    level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
    ageGroup: string;
    minAge: number;
    maxAge: number;
    title: string;
    titleAm: string;
    description: string;
    descriptionAm: string;
  }) =>
    apiFetch<{ course: Course }>('/sunday-school/courses', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  uploadSundaySchoolLesson: (
    courseId: string,
    payload: {
      title: string;
      titleAm: string;
      durationMinutes: number;
      content: string;
      contentAm: string;
      scriptureReference: string;
      mediaFileName?: string;
      mediaDataUrl?: string;
    },
  ) =>
    apiFetch<{ lesson: Lesson }>(`/sunday-school/courses/${encodeURIComponent(courseId)}/lessons`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getCourseDetail: (courseId: string) =>
    apiFetch<{
      course: Course;
      lessons: Lesson[];
      quiz: Array<Omit<QuizQuestion, 'correctIndex'>>;
      enrollment: Enrollment | null;
    }>(`/sunday-school/courses/${encodeURIComponent(courseId)}`),

  enrollCourse: (courseId: string) =>
    apiFetch<{ enrollment: Enrollment }>(`/sunday-school/courses/${encodeURIComponent(courseId)}/enroll`, {
      method: 'POST',
    }),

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

  getAttendance: () =>
    apiFetch<{
      attendance: AttendanceRecord[];
      students: Array<{ id: string; fullName: string; email: string; parishId: string }>;
    }>('/sunday-school/attendance'),

  recordAttendance: (payload: {
    courseId: string;
    studentUserId: string;
    status: 'PRESENT' | 'ABSENT' | 'EXCUSED';
  }) =>
    apiFetch<{ record: AttendanceRecord }>('/sunday-school/attendance', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Analytics
  getAnalyticsOverview: () => apiFetch<PlatformAnalytics>('/analytics/overview'),
};
