export type UserRole =
  | 'NATIONAL_ADMIN'
  | 'DIOCESE_ADMIN'
  | 'PARISH_ADMIN'
  | 'TEACHER'
  | 'MEMBER';

export type LanguageCode = 'en' | 'am';

export type ContributionType = 'TITHE' | 'OFFERING' | 'VOW' | 'BUILDING';

export type PaymentMethod = 'TELEBIRR' | 'CBE_BIRR' | 'CHAPA' | 'BANK_TRANSFER';

export type CharityCategory =
  | 'CLERGY_ELDER_CARE'
  | 'ABINET_EDUCATION'
  | 'ORPHAN_FAMILY_AID'
  | 'EMERGENCY_RELIEF';

export type CourseTrack =
  | 'DOGMA'
  | 'MEZMUR'
  | 'CHURCH_HISTORY'
  | 'GEEZ'
  | 'YOUTH_ETHICS';

export interface User {
  id: string;
  fullName: string;
  fullNameAm?: string;
  email: string;
  phone: string;
  role: UserRole;
  dioceseId?: string | null;
  parishId?: string | null;
  parishName?: string | null;
  dioceseName?: string | null;
  preferredLanguage: LanguageCode;
  age?: number | null;
  knowledgeLevel?: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  monthlyTitheCommitmentEtb?: number;
  createdAt: string;
}

export interface Diocese {
  id: string;
  name: string;
  nameAm: string;
  region: string;
  archbishopName: string;
  parishCount?: number;
}

export interface Parish {
  id: string;
  dioceseId: string;
  dioceseName?: string;
  name: string;
  nameAm: string;
  city: string;
  tabotName: string;
  priestInCharge: string;
  memberCount: number;
}

export interface Contribution {
  id: string;
  userId: string;
  donorName: string;
  parishId: string;
  parishName?: string;
  parishNameAm?: string;
  dioceseName?: string;
  type: ContributionType;
  amountEtb: number;
  paymentMethod: PaymentMethod;
  paymentReference: string;
  receiptCode: string;
  ethiopianDate: string;
  ethiopianMonthKey: string;
  vowPurpose?: string | null;
  notes?: string | null;
  proofFileName?: string | null;
  proofDataUrl?: string | null;
  status: 'COMPLETED' | 'PENDING';
  createdAt: string;
}

export interface CharityCampaign {
  id: string;
  parishId?: string | null;
  parishName?: string | null;
  dioceseId?: string | null;
  dioceseName?: string | null;
  title: string;
  titleAm: string;
  description: string;
  descriptionAm: string;
  category: CharityCategory;
  targetAmountEtb: number;
  raisedAmountEtb: number;
  disbursedAmountEtb: number;
  beneficiaryCount: number;
  status: 'ACTIVE' | 'COMPLETED';
  verifiedBy: string;
  createdAt: string;
}

export interface CharityDonation {
  id: string;
  campaignId: string;
  campaignTitle?: string;
  userId?: string | null;
  donorName: string;
  amountEtb: number;
  paymentMethod: PaymentMethod;
  receiptCode: string;
  ethiopianDate: string;
  message?: string | null;
  proofFileName?: string | null;
  proofDataUrl?: string | null;
  createdAt: string;
}

export interface CharityDisbursement {
  id: string;
  campaignId: string;
  campaignTitle?: string;
  amountEtb: number;
  recipientGroup: string;
  purpose: string;
  approvedBy: string;
  referenceDoc: string;
  ethiopianDate: string;
  createdAt: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  questionAm: string;
  options: string[];
  optionsAm?: string[];
  correctIndex: number;
}

export interface Lesson {
  id: string;
  courseId: string;
  orderIndex: number;
  title: string;
  titleAm: string;
  durationMinutes: number;
  content: string;
  contentAm: string;
  scriptureReference: string;
  mediaFileName?: string | null;
  mediaDataUrl?: string | null;
  completed?: boolean;
}

export type AgeGroup = 'CHILDREN' | 'YOUTH' | 'YOUNG_ADULT' | 'ADULT' | 'ALL_AGES';

export interface Course {
  id: string;
  track: CourseTrack;
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  ageGroup?: AgeGroup;
  minAge?: number;
  maxAge?: number;
  title: string;
  titleAm: string;
  description: string;
  descriptionAm: string;
  instructorName: string;
  parishId?: string | null;
  parishName?: string | null;
  lessonCount?: number;
  enrolledCount?: number;
  enrollment?: Enrollment | null;
}

export interface StudentResult {
  enrollmentId: string;
  courseId: string;
  courseTitle: string;
  courseTitleAm: string;
  track: CourseTrack;
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  progressPercent: number;
  quizScore: number | null;
  passed: boolean;
  certificateCode: string | null;
  enrolledAt: string;
  completedAt: string | null;
}

export interface Enrollment {
  id: string;
  courseId: string;
  userId: string;
  progressPercent: number;
  completedLessonIds: string[];
  quizScore?: number | null;
  certificateCode?: string | null;
  enrolledAt: string;
  completedAt?: string | null;
}

export interface AttendanceRecord {
  id: string;
  courseId: string;
  courseTitle?: string;
  parishId: string;
  studentUserId: string;
  studentName?: string;
  sessionDate: string;
  ethiopianDate: string;
  status: 'PRESENT' | 'ABSENT' | 'EXCUSED';
  recordedBy: string;
}

export interface Announcement {
  id: string;
  title: string;
  titleAm: string;
  summary: string;
  summaryAm: string;
  category: 'TITHE' | 'CHARITY' | 'SUNDAY_SCHOOL' | 'CHURCH';
  ethiopianDate: string;
  imageUrl: string;
  createdAt: string;
}

export interface PlatformAnalytics {
  totals: {
    totalTitheEtb: number;
    totalOfferingEtb: number;
    totalCharityRaisedEtb: number;
    totalCharityDisbursedEtb: number;
    activeCampaigns: number;
    totalParishes: number;
    totalDioceses: number;
    totalStudentsEnrolled: number;
    certificatesIssued: number;
  };
  byContributionType: Array<{ type: ContributionType; totalEtb: number; count: number }>;
  byPaymentMethod: Array<{ method: PaymentMethod; totalEtb: number; count: number }>;
  monthlyTrends: Array<{ monthKey: string; titheEtb: number; offeringEtb: number; charityEtb: number }>;
  topParishes: Array<{ parishId: string; parishName: string; totalEtb: number; contributionCount: number }>;
}

