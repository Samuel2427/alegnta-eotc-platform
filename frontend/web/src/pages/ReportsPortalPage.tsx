import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Building2,
  CalendarCheck2,
  FileCheck2,
  ShieldCheck,
  Users,
} from 'lucide-react';
import type {
  CharityCampaign,
  Contribution,
  Course,
  Diocese,
  Parish,
  PlatformAnalytics,
} from '@eotc/shared';
import { useApp } from '../context/AppContext.tsx';
import { api } from '../lib/api.ts';

export function ReportsPortalPage({ initialTab = 'reports' }: { initialTab?: 'reports' | 'portal' }) {
  const { user, lang, setAuthModalOpen, tr } = useApp();
  const [analytics, setAnalytics] = useState<PlatformAnalytics | null>(null);
  const [dioceses, setDioceses] = useState<Diocese[]>([]);
  const [parishes, setParishes] = useState<Parish[]>([]);
  const [selectedDiocese, setSelectedDiocese] = useState<string>('');
  const [ledger, setLedger] = useState<Contribution[]>([]);
  const [campaigns, setCampaigns] = useState<CharityCampaign[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [students, setStudents] = useState<Array<{ id: string; fullName: string; email: string }>>([]);

  // Admin action forms
  const [disburseCampaignId, setDisburseCampaignId] = useState('');
  const [disburseAmount, setDisburseAmount] = useState('5000');
  const [disburseRecipient, setDisburseRecipient] = useState('');
  const [disbursePurpose, setDisbursePurpose] = useState('');
  const [attCourseId, setAttCourseId] = useState('');
  const [attStudentId, setAttStudentId] = useState('');
  const [attStatus, setAttStatus] = useState<'PRESENT' | 'ABSENT' | 'EXCUSED'>('PRESENT');
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const isAdmin =
    user && ['NATIONAL_ADMIN', 'DIOCESE_ADMIN', 'PARISH_ADMIN'].includes(user.role);
  const isStaff =
    user && ['NATIONAL_ADMIN', 'DIOCESE_ADMIN', 'PARISH_ADMIN', 'TEACHER'].includes(user.role);

  useEffect(() => {
    api.getAnalyticsOverview().then(setAnalytics).catch(() => {});
    api.getDioceses().then((r) => setDioceses(r.dioceses)).catch(() => {});
    api.getCampaigns().then((r) => {
      setCampaigns(r.campaigns);
      if (r.campaigns[0]) setDisburseCampaignId(r.campaigns[0].id);
    }).catch(() => {});
    api.getCourses().then((r) => {
      setCourses(r.courses);
      if (r.courses[0]) setAttCourseId(r.courses[0].id);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    api.getParishes(selectedDiocese || undefined).then((r) => setParishes(r.parishes)).catch(() => {});
  }, [selectedDiocese]);

  useEffect(() => {
    if (isAdmin) {
      api.getLedger().then((r) => setLedger(r.ledger)).catch(() => {});
    } else {
      setLedger([]);
    }
    if (isStaff) {
      api.getAttendance().then((r) => {
        setStudents(r.students);
        if (r.students[0]) setAttStudentId(r.students[0].id);
      }).catch(() => {});
    } else {
      setStudents([]);
    }
  }, [isAdmin, isStaff]);

  const handleDisburse = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFeedback('');
    try {
      await api.disburseCampaignFunds(disburseCampaignId, {
        amountEtb: Number(disburseAmount),
        recipientGroup: disburseRecipient,
        purpose: disbursePurpose,
      });
      setDisburseRecipient('');
      setDisbursePurpose('');
      setFeedback(
        lang === 'am'
          ? 'የበጎ አድራጎት ወጪ በግልጽ የኦዲት መዝገብ ላይ ተመዝግቧል።'
          : 'Disbursement recorded cleanly on the public transparency audit log.',
      );
      api.getAnalyticsOverview().then(setAnalytics).catch(() => {});
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Disbursement failed');
    }
  };

  const handleAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFeedback('');
    try {
      await api.recordAttendance({
        courseId: attCourseId,
        studentUserId: attStudentId,
        status: attStatus,
      });
      setFeedback(
        lang === 'am' ? 'የተማሪው የክፍል ክትትል ተመዝግቧል።' : 'Student Sunday School attendance recorded.',
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not record attendance');
    }
  };

  return (
    <div className="container page-shell">
      <div className="page-header">
        <div>
          <h1>
            {initialTab === 'reports'
              ? lang === 'am'
                ? 'ብሔራዊ የፋይናንስና የአገልግሎት ሪፖርቶች'
                : 'National Stewardship & Transparency Reports'
              : isStaff
                ? lang === 'am'
                  ? 'የቤተ ክርስቲያን አህጉረ ስብከት እና አስተዳደር መድረክ'
                  : 'Church Directory & Governance Portal'
                : lang === 'am'
                  ? 'የአህጉረ ስብከት እና የአጥቢያ አብያተ ክርስቲያናት ማውጫ'
                  : 'Diocese & Parish Directory'}
          </h1>
          <p>
            {lang === 'am'
              ? 'በሀገር አቀፍ ደረጃ የአሥራት፣ የበጎ አድራጎት እና የሰንበት ት/ቤት እንቅስቃሴን ግልጽ መረጃ ይከታተሉ።'
              : 'Live transparency metrics across dioceses, parishes, payment gateways, charity disbursements, and Sunday School enrollment.'}
          </p>
        </div>
        {!user && (
          <button type="button" className="btn btn-gold" onClick={() => setAuthModalOpen(true)}>
            <ShieldCheck size={16} />
            <span>{tr('navSignIn')}</span>
          </button>
        )}
      </div>

      {analytics && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">{tr('totalTithe')}</div>
            <div className="stat-value">{analytics.totals.totalTitheEtb.toLocaleString()} ETB</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">{tr('totalOfferings')}</div>
            <div className="stat-value">{analytics.totals.totalOfferingEtb.toLocaleString()} ETB</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">{tr('charityRaised')}</div>
            <div className="stat-value">{analytics.totals.totalCharityRaisedEtb.toLocaleString()} ETB</div>
            <div style={{ fontSize: '0.76rem', color: 'var(--ink-500)', marginTop: 4 }}>
              {lang === 'am' ? 'ወጪ የተደረገ፦ ' : 'Disbursed: '}
              {analytics.totals.totalCharityDisbursedEtb.toLocaleString()} ETB
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">{tr('studentsEnrolled')}</div>
            <div className="stat-value">{analytics.totals.totalStudentsEnrolled}</div>
            <div style={{ fontSize: '0.76rem', color: 'var(--ink-500)', marginTop: 4 }}>
              {analytics.totals.certificatesIssued} {lang === 'am' ? 'የምስክር ወረቀቶች' : 'Certificates'}
            </div>
          </div>
        </div>
      )}

      {feedback && (
        <div className="alert-success" style={{ marginBottom: 16 }}>
          {feedback}
        </div>
      )}
      {error && (
        <div className="alert-error" style={{ marginBottom: 16 }}>
          {error}
        </div>
      )}

      {/* Charts / Breakdowns */}
      {analytics && (
        <div className="two-col" style={{ marginBottom: 24 }}>
          <section className="card">
            <h2 className="card-title">
              <BarChart3 size={20} />
              <span>{lang === 'am' ? 'በክፍያ መንገድ እና በዓይነት' : 'Breakdown by Channel & Type'}</span>
            </h2>
            <div style={{ display: 'grid', gap: 12 }}>
              {analytics.byPaymentMethod.map((m) => {
                const maxVal = Math.max(1, ...analytics.byPaymentMethod.map((x) => x.totalEtb));
                const pct = Math.round((m.totalEtb / maxVal) * 100);
                return (
                  <div key={m.method}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: 4 }}>
                      <strong>{m.method}</strong>
                      <span>
                        {m.totalEtb.toLocaleString()} ETB ({m.count})
                      </span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="card">
            <h2 className="card-title">
              <Building2 size={20} />
              <span>{lang === 'am' ? 'በአጥቢያዎች የተሰበሰበ አስተዋጽኦ' : 'Top Parishes by Stewardship'}</span>
            </h2>
            <div style={{ display: 'grid', gap: 12 }}>
              {analytics.topParishes.map((p) => {
                const maxVal = Math.max(1, ...analytics.topParishes.map((x) => x.totalEtb));
                const pct = Math.round((p.totalEtb / maxVal) * 100);
                return (
                  <div key={p.parishId}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: 4 }}>
                      <strong>{p.parishName}</strong>
                      <span>{p.totalEtb.toLocaleString()} ETB</span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* Diocese & Parish Directory */}
      <section className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
          <h2 className="card-title" style={{ margin: 0 }}>
            <Building2 size={20} />
            <span>{lang === 'am' ? 'የአህጉረ ስብከት እና የአጥቢያ አብያተ ክርስቲያናት ማውጫ' : 'Diocese & Parish Directory'}</span>
          </h2>
          <select
            className="select"
            style={{ width: 'auto', minWidth: 0, maxWidth: '100%' }}
            value={selectedDiocese}
            onChange={(e) => setSelectedDiocese(e.target.value)}
          >
            <option value="">{lang === 'am' ? 'ሁሉም አህጉረ ስብከት' : 'All Dioceses'}</option>
            {dioceses.map((d) => (
              <option key={d.id} value={d.id}>
                {lang === 'am' ? d.nameAm : d.name}
              </option>
            ))}
          </select>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{lang === 'am' ? 'አጥቢያ ቤተ ክርስቲያን' : 'Parish'}</th>
                <th>{lang === 'am' ? 'ሀገረ ስብከት' : 'Diocese'}</th>
                <th>{lang === 'am' ? 'ታቦት' : 'Tabot'}</th>
                <th>{lang === 'am' ? 'አስተዳዳሪ' : 'Priest in Charge'}</th>
                <th>{lang === 'am' ? 'ምእመናን' : 'Members'}</th>
              </tr>
            </thead>
            <tbody>
              {parishes.map((p) => (
                <tr key={p.id}>
                  <td>
                    <strong>{lang === 'am' ? p.nameAm : p.name}</strong>
                    <div style={{ fontSize: '0.75rem', color: 'var(--ink-500)' }}>{p.city}</div>
                  </td>
                  <td>{p.dioceseName}</td>
                  <td>{p.tabotName}</td>
                  <td>{p.priestInCharge}</td>
                  <td>
                    <span className="badge badge-green">
                      <Users size={12} /> {p.memberCount.toLocaleString()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Role-Based Governance Tools */}
      {isStaff && (
        <div className="two-col" style={{ marginBottom: 24 }}>
          {isAdmin && (
            <section className="card">
              <h2 className="card-title">
                <FileCheck2 size={20} />
                <span>{lang === 'am' ? 'የበጎ አድራጎት ወጪ መዝግብ (Admin)' : 'Record Charity Disbursement (Admin)'}</span>
              </h2>
              <form onSubmit={handleDisburse} className="form-grid">
                <div className="field">
                  <label>{lang === 'am' ? 'መርሐ ግብር' : 'Campaign'}</label>
                  <select
                    className="select"
                    value={disburseCampaignId}
                    onChange={(e) => setDisburseCampaignId(e.target.value)}
                  >
                    {campaigns.map((c) => (
                      <option key={c.id} value={c.id}>
                        {lang === 'am' ? c.titleAm : c.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>{lang === 'am' ? 'ወጪ መጠን (ብር)' : 'Amount (ETB)'}</label>
                  <input
                    className="input"
                    type="number"
                    min={100}
                    value={disburseAmount}
                    onChange={(e) => setDisburseAmount(e.target.value)}
                    required
                  />
                </div>
                <div className="field">
                  <label>{lang === 'am' ? 'ተቀባይ ክፍል' : 'Recipient Group'}</label>
                  <input
                    className="input"
                    value={disburseRecipient}
                    onChange={(e) => setDisburseRecipient(e.target.value)}
                    placeholder="Abinet School Group / Elders"
                    required
                  />
                </div>
                <div className="field">
                  <label>{lang === 'am' ? 'ዓላማ / ማብራሪያ' : 'Purpose & Proof'}</label>
                  <input
                    className="input"
                    value={disbursePurpose}
                    onChange={(e) => setDisbursePurpose(e.target.value)}
                    placeholder="Grain & educational supplies"
                    required
                  />
                </div>
                <button type="submit" className="btn btn-green">
                  {lang === 'am' ? 'ወጪውን አጽድቅና መዝግብ' : 'Approve & Record Disbursement'}
                </button>
              </form>
            </section>
          )}

          <section className="card">
            <h2 className="card-title">
              <CalendarCheck2 size={20} />
              <span>{lang === 'am' ? 'የሰንበት ት/ቤት ክትትል መዝግብ (Staff)' : 'Record Sunday School Attendance (Staff)'}</span>
            </h2>
            <form onSubmit={handleAttendance} className="form-grid">
              <div className="field">
                <label>{lang === 'am' ? 'ትምህርት' : 'Course'}</label>
                <select className="select" value={attCourseId} onChange={(e) => setAttCourseId(e.target.value)}>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {lang === 'am' ? c.titleAm : c.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>{lang === 'am' ? 'ተማሪ' : 'Student'}</label>
                <select className="select" value={attStudentId} onChange={(e) => setAttStudentId(e.target.value)}>
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.fullName} ({s.email})
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>{lang === 'am' ? 'ሁኔታ' : 'Status'}</label>
                <div className="chip-row">
                  {(['PRESENT', 'ABSENT', 'EXCUSED'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      className={`choice-chip ${attStatus === st ? 'selected' : ''}`}
                      onClick={() => setAttStatus(st)}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
              <button type="submit" className="btn btn-gold">
                {lang === 'am' ? 'ክትትል መዝግብ' : 'Save Attendance'}
              </button>
            </form>
          </section>
        </div>
      )}

      {isAdmin && ledger.length > 0 && (
        <section className="card">
          <h2 className="card-title">
            <ShieldCheck size={20} />
            <span>{lang === 'am' ? 'የአጥቢያ/ብሔራዊ የፋይናንስ መዝገብ (Admin Ledger)' : 'Parish & National Financial Ledger'}</span>
          </h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{lang === 'am' ? 'ደረሰኝ' : 'Receipt'}</th>
                  <th>{lang === 'am' ? 'ሰጪ' : 'Contributor'}</th>
                  <th>{lang === 'am' ? 'አጥቢያ' : 'Parish'}</th>
                  <th>{lang === 'am' ? 'ዓይነት' : 'Type'}</th>
                  <th>{lang === 'am' ? 'መጠን' : 'Amount'}</th>
                  <th>{lang === 'am' ? 'ቀን' : 'Date'}</th>
                </tr>
              </thead>
              <tbody>
                {ledger.map((item) => (
                  <tr key={item.id}>
                    <td style={{ fontFamily: 'monospace' }}>{item.receiptCode}</td>
                    <td><strong>{item.donorName}</strong></td>
                    <td>{lang === 'am' ? item.parishNameAm || item.parishName : item.parishName}</td>
                    <td><span className="badge badge-green">{item.type}</span></td>
                    <td><strong>{item.amountEtb.toLocaleString()} ETB</strong></td>
                    <td>{item.ethiopianDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
