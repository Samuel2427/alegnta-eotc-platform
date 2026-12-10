import assert from 'node:assert/strict';
import http from 'node:http';
import { after, before, describe, it } from 'node:test';
import { createApp } from '../src/app.ts';

let server: http.Server;
let baseUrl = '';

async function request(path: string, options: RequestInit = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers ?? {}) },
  });
  const body = await res.json();
  return { status: res.status, body };
}

describe('Alegnta EOTC National Platform API', () => {
  before(async () => {
    const { app } = createApp({ dbPath: ':memory:' });
    await new Promise<void>((resolve) => {
      server = app.listen(0, () => {
        const addr = server.address();
        if (addr && typeof addr === 'object') {
          baseUrl = `http://127.0.0.1:${addr.port}`;
        }
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it('serves health check, dioceses, parishes, and announcements, and restricts parish summaries & analytics to staff/admins', async () => {
    const health = await request('/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.body.status, 'ok');

    const unauthSummary = await request('/api/churches/parishes/par-trinity/summary');
    assert.equal(unauthSummary.status, 401);

    const unauthAnalytics = await request('/api/analytics/overview');
    assert.equal(unauthAnalytics.status, 401);

    const memberLogin = await request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'member@alegnta.org', password: 'Password123!' }),
    });
    const memberSummary = await request('/api/churches/parishes/par-trinity/summary', {
      headers: { Authorization: `Bearer ${memberLogin.body.token}` },
    });
    assert.equal(memberSummary.status, 403);

    const memberAnalytics = await request('/api/analytics/overview', {
      headers: { Authorization: `Bearer ${memberLogin.body.token}` },
    });
    assert.equal(memberAnalytics.status, 403);

    const adminLogin = await request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'admin@alegnta.org', password: 'Password123!' }),
    });
    const adminSummary = await request('/api/churches/parishes/par-trinity/summary', {
      headers: { Authorization: `Bearer ${adminLogin.body.token}` },
    });
    assert.equal(adminSummary.status, 200);

    const dioceses = await request('/api/churches/dioceses');
    assert.equal(dioceses.status, 200);
    assert.ok(dioceses.body.dioceses.length >= 4);

    const analytics = await request('/api/analytics/overview', {
      headers: { Authorization: `Bearer ${adminLogin.body.token}` },
    });
    assert.equal(analytics.status, 200);
    assert.ok(analytics.body.totals.totalParishes >= 6);

    const parishes = await request('/api/churches/parishes');
    assert.equal(parishes.status, 200);
    assert.ok(parishes.body.parishes.length >= 6);

    const announcements = await request('/api/churches/announcements');
    assert.equal(announcements.status, 200);
    assert.equal(announcements.body.announcements.length, 3);
  });

  it('supports login, tithe contribution creation, and public receipt verification', async () => {
    const login = await request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'member@alegnta.org', password: 'Password123!' }),
    });
    assert.equal(login.status, 200);
    assert.ok(login.body.token);
    assert.equal(login.body.user.role, 'MEMBER');

    const created = await request('/api/contributions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${login.body.token}` },
      body: JSON.stringify({
        parishId: 'par-trinity',
        type: 'TITHE',
        amountEtb: 1800,
        paymentMethod: 'TELEBIRR',
        payerPhone: '0911223344',
      }),
    });
    assert.equal(created.status, 201);
    const receiptCode = created.body.contribution.receiptCode;
    assert.match(receiptCode, /^EOTC-\d{4}-\d{4}-/);

    const verified = await request(`/api/contributions/verify/${receiptCode}`);
    assert.equal(verified.status, 200);
    assert.equal(verified.body.verified, true);
    assert.equal(verified.body.record.amountEtb, 1800);

    // Also test Chapa / Telebirr payment initiation & verification flow
    const payCfg = await request('/api/payments/config');
    assert.equal(payCfg.status, 200);
    assert.equal(payCfg.body.mode, 'SANDBOX');

    const initPay = await request('/api/payments/chapa/initiate', {
      method: 'POST',
      headers: { Authorization: `Bearer ${login.body.token}` },
      body: JSON.stringify({
        kind: 'CONTRIBUTION',
        parishId: 'par-trinity',
        type: 'TITHE',
        amountEtb: 1200,
        paymentMethod: 'TELEBIRR',
        phone: '0911223344',
      }),
    });
    assert.equal(initPay.status, 201);
    assert.ok(initPay.body.txRef);

    const verifyPay = await request(`/api/payments/chapa/verify/${initPay.body.txRef}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${login.body.token}` },
    });
    assert.equal(verifyPay.status, 200);
    assert.equal(verifyPay.body.verified, true);
    assert.equal(verifyPay.body.record.status, 'COMPLETED');
  });

  it('supports charity donations and role-protected disbursement audit logging', async () => {
    const unauthList = await request('/api/charity/campaigns');
    assert.equal(unauthList.status, 401);

    const memberLogin = await request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'member@alegnta.org', password: 'Password123!' }),
    });

    const list = await request('/api/charity/campaigns', {
      headers: { Authorization: `Bearer ${memberLogin.body.token}` },
    });
    assert.equal(list.status, 200);
    assert.equal(list.body.disbursements.length, 0);
    const campaignId = list.body.campaigns[0].id;
    const initialRaised = list.body.campaigns[0].raisedAmountEtb;

    const donate = await request(`/api/charity/campaigns/${campaignId}/donate`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${memberLogin.body.token}` },
      body: JSON.stringify({
        amountEtb: 1000,
        paymentMethod: 'CBE_BIRR',
        donorName: 'Abebe Kebede',
        message: 'God bless',
      }),
    });
    assert.equal(donate.status, 201);
    assert.equal(donate.body.raisedAmountEtb, initialRaised + 1000);

    // Member cannot disburse funds
    const forbidden = await request(`/api/charity/campaigns/${campaignId}/disburse`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${memberLogin.body.token}` },
      body: JSON.stringify({
        amountEtb: 500,
        recipientGroup: 'Test',
        purpose: 'Test',
      }),
    });
    assert.equal(forbidden.status, 403);

    // National admin can disburse funds
    const adminLogin = await request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'admin@alegnta.org', password: 'Password123!' }),
    });
    const disburse = await request(`/api/charity/campaigns/${campaignId}/disburse`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminLogin.body.token}` },
      body: JSON.stringify({
        amountEtb: 5000,
        recipientGroup: 'Abinet Scholars Group B',
        purpose: 'Winter blankets & books',
      }),
    });
    assert.equal(disburse.status, 201);
    assert.equal(disburse.body.disbursement.amountEtb, 5000);
  });

  it('supports Sunday School enrollment, lesson completion, quiz grading, and attendance', async () => {
    const memberLogin = await request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'member@alegnta.org', password: 'Password123!' }),
    });
    const token = memberLogin.body.token;

    const courseDetail = await request('/api/sunday-school/courses/crs-mezmur', {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(courseDetail.status, 200);
    assert.ok(courseDetail.body.lessons.length >= 2);

    const enroll = await request('/api/sunday-school/courses/crs-mezmur/enroll', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(enroll.status, 201);

    const complete = await request('/api/sunday-school/lessons/les-mezmur-1/complete', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(complete.status, 200);
    assert.ok(complete.body.enrollment.progressPercent >= 50);

    const quiz = await request('/api/sunday-school/courses/crs-mezmur/quiz', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ answers: { 'qz-mezmur-1': 0 } }),
    });
    assert.equal(quiz.status, 200);
    assert.equal(quiz.body.passed, true);
    assert.equal(quiz.body.scorePercent, 100);
    assert.ok(Array.isArray(quiz.body.questionResults));
    assert.equal(quiz.body.questionResults[0].isCorrect, true);
    assert.ok(quiz.body.enrollment.certificateCode);

    const certVerify = await request(
      `/api/sunday-school/certificates/verify/${quiz.body.enrollment.certificateCode}`,
    );
    assert.equal(certVerify.status, 200);
    assert.equal(certVerify.body.verified, true);
    assert.equal(certVerify.body.certificate.courseTitle, 'Introduction to St. Yared Zema & Sunday Hymns');

    const results = await request('/api/sunday-school/my-results', {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(results.status, 200);
    assert.ok(results.body.results.some((r: { courseId: string; passed: boolean }) => r.courseId === 'crs-mezmur' && r.passed));

    const ageFiltered = await request('/api/sunday-school/courses?age=9', {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(ageFiltered.status, 200);
    assert.ok(ageFiltered.body.courses.some((c: { id: string }) => c.id === 'crs-children-mezmur'));

    // Admin can upload a new lesson/mezmur
    const adminLogin = await request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'admin@alegnta.org', password: 'Password123!' }),
    });
    const uploaded = await request('/api/sunday-school/courses/crs-mezmur/lessons', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminLogin.body.token}` },
      body: JSON.stringify({
        title: 'Sunday Morning Mezmur Practice',
        titleAm: 'የእሁድ ጠዋት መዝሙር ልምምድ',
        content: 'Practice hymn lyrics.',
        contentAm: 'የመዝሙር ግጥም ልምምድ።',
        scriptureReference: 'Psalm 150',
      }),
    });
    assert.equal(uploaded.status, 201);
    assert.equal(uploaded.body.lesson.title, 'Sunday Morning Mezmur Practice');
  });
});
