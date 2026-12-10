import React, { useEffect, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  CreditCard,
  HandHeart,
  QrCode,
  Receipt,
  Search,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import type {
  Contribution,
  ContributionType,
  Parish,
  PaymentMethod,
} from '@eotc/shared';
import { PaymentCheckoutModal, type CheckoutConfirmationPayload, type CheckoutSummary } from '../components/PaymentCheckoutModal.tsx';
import { ReceiptModal, type ReceiptData } from '../components/ReceiptModal.tsx';
import { useApp } from '../context/AppContext.tsx';
import { api } from '../lib/api.ts';

const PRESET_AMOUNTS = [200, 500, 1000, 1500, 2500, 5000];

const GATEWAY_CARDS: Array<{
  id: PaymentMethod;
  titleEn: string;
  titleAm: string;
  sub: string;
  accent: string;
}> = [
  { id: 'TELEBIRR', titleEn: 'telebirr', titleAm: 'ቴሌብር', sub: '*127# · ID 8810', accent: '#009fe3' },
  { id: 'CBE_BIRR', titleEn: 'CBE Birr', titleAm: 'ሲቢኢ ብር', sub: '*847# · 881100', accent: '#6f2c91' },
  { id: 'CHAPA', titleEn: 'Chapa', titleAm: 'ቻፓ', sub: 'Card & Wallet', accent: '#0e5b37' },
  { id: 'BANK_TRANSFER', titleEn: 'Bank Transfer', titleAm: 'የባንክ ዝውውር', sub: 'CBE 1000248819201', accent: '#b87f14' },
];

export function TitheOfferingPage() {
  const { user, lang, tr, setAuthModalOpen, setVerifyModalOpen } = useApp();
  const [parishes, setParishes] = useState<Parish[]>([]);
  const [contributions, setContributions] = useState<Contribution[]>([]);
  const [summary, setSummary] = useState<{
    totalTitheEtb: number;
    totalOfferingEtb: number;
    currentMonthTitheEtb: number;
    titheMonthsCount: number;
  } | null>(null);

  const [parishId, setParishId] = useState('par-trinity');
  const [type, setType] = useState<ContributionType>('TITHE');
  const [amountEtb, setAmountEtb] = useState('1500');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('TELEBIRR');
  const [payerPhone, setPayerPhone] = useState('');
  const [vowPurpose, setVowPurpose] = useState('');
  const [notes, setNotes] = useState('');

  const [checkout, setCheckout] = useState<CheckoutSummary | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [activeReceipt, setActiveReceipt] = useState<ReceiptData | null>(null);

  useEffect(() => {
    api.getParishes().then((r) => setParishes(r.parishes)).catch(() => {});
  }, []);

  useEffect(() => {
    if (user?.parishId) setParishId(user.parishId);
    if (user) {
      api
        .getMyContributions()
        .then((r) => {
          setContributions(r.contributions);
          setSummary(r.summary);
        })
        .catch(() => {});
    } else {
      setContributions([]);
      setSummary(null);
    }
  }, [user]);

  const typeLabelMap: Record<ContributionType, string> = {
    TITHE: tr('titheLabel'),
    OFFERING: tr('offeringLabel'),
    VOW: tr('vowLabel'),
    BUILDING: tr('buildingLabel'),
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    const numericAmount = Number(amountEtb);
    if (!Number.isFinite(numericAmount) || numericAmount < 10) {
      setError(lang === 'am' ? 'እባክዎ ትክክለኛ መጠን (ቢያንስ 10 ብር) ያስገቡ።' : 'Please enter a valid amount (minimum 10 ETB).');
      return;
    }
    setError('');
    const parishObj = parishes.find((p) => p.id === parishId);
    setCheckout({
      kind: 'CONTRIBUTION',
      parishId,
      contributionType: type,
      vowPurpose: type === 'VOW' ? vowPurpose : undefined,
      notes: notes || undefined,
      recipientTitle: parishObj ? (lang === 'am' ? parishObj.nameAm : parishObj.name) : parishId,
      contributionLabel: typeLabelMap[type],
      amountEtb: numericAmount,
      paymentMethod,
      payerAccount: payerPhone || user.phone || '',
    });
  };

  const handleConfirmPayment = async ({
    gatewayNote,
    proofFileName,
    proofDataUrl,
    verifiedRecord,
  }: CheckoutConfirmationPayload) => {
    setError('');
    setSubmitting(true);
    try {
      let c: Contribution;
      if (verifiedRecord) {
        c = verifiedRecord as unknown as Contribution;
      } else {
        const combinedNotes = [notes, gatewayNote].filter(Boolean).join(' · ');
        const res = await api.createContribution({
          parishId,
          type,
          amountEtb: Number(amountEtb),
          paymentMethod,
          payerPhone: payerPhone || undefined,
          vowPurpose: type === 'VOW' ? vowPurpose : undefined,
          notes: combinedNotes || undefined,
          proofFileName,
          proofDataUrl,
        });
        c = res.contribution;
      }
      setContributions((prev) => [c, ...prev]);
      const refreshed = await api.getMyContributions();
      setSummary(refreshed.summary);
      setCheckout(null);
      setActiveReceipt({
        receiptCode: c.receiptCode,
        donorName: c.donorName,
        parishOrCampaign: lang === 'am' ? c.parishNameAm || c.parishName || '' : c.parishName || '',
        typeLabel: typeLabelMap[c.type],
        amountEtb: c.amountEtb,
        paymentMethod: c.paymentMethod,
        paymentReference: c.paymentReference,
        ethiopianDate: c.ethiopianDate,
        notes: c.notes,
        proofFileName: c.proofFileName,
        proofDataUrl: c.proofDataUrl,
      });
      setVowPurpose('');
      setNotes('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment could not be completed');
    } finally {
      setSubmitting(false);
    }
  };

  const goal = user?.monthlyTitheCommitmentEtb || 1500;
  const currentMonthPaid = summary?.currentMonthTitheEtb ?? 0;
  const goalPercent = Math.min(100, Math.round((currentMonthPaid / Math.max(1, goal)) * 100));

  return (
    <div className="container page-shell">
      <div className="page-header">
        <div>
          <h1>{lang === 'am' ? 'አሥራት (10%)፣ መባዕ እና ስለት' : 'Tithe (Asrat), Offerings & Vows'}</h1>
          <p>
            {lang === 'am'
              ? 'በቴሌብር፣ ሲቢኢ ብር እና ቻፓ ወደ አጥቢያ ቤተ ክርስቲያንዎ በቀጥታ ይስጡ — ወዲያውኑ የተረጋገጠ ዲጂታል ደረሰኝ ያግኙ።'
              : 'Send your monthly tithe and offerings directly to your parish via Ethiopian digital gateways with verifiable receipts.'}
          </p>
        </div>
        <button type="button" className="btn btn-gold" onClick={() => setVerifyModalOpen(true)}>
          <QrCode size={16} />
          <span>{tr('verifyReceipt')}</span>
        </button>
      </div>

      {user && summary && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">{lang === 'am' ? 'ጠቅላላ አሥራት' : 'Total Tithe Given'}</div>
            <div className="stat-value">{summary.totalTitheEtb.toLocaleString()} ETB</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">{lang === 'am' ? 'መባዕ እና ስለት' : 'Offerings & Vows'}</div>
            <div className="stat-value">{summary.totalOfferingEtb.toLocaleString()} ETB</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">{lang === 'am' ? 'የዚህ ወር አሥራት ዕቅድ' : 'This Month Tithe Goal'}</div>
            <div className="stat-value" style={{ fontSize: '1.25rem' }}>
              {currentMonthPaid.toLocaleString()} / {goal.toLocaleString()} ETB
            </div>
            <div className="progress-track" style={{ marginTop: 8 }}>
              <div className="progress-fill" style={{ width: `${goalPercent}%` }} />
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">{lang === 'am' ? 'የተከፈለባቸው ወራት' : 'Faithful Months'}</div>
            <div className="stat-value">{summary.titheMonthsCount}</div>
          </div>
        </div>
      )}

      <div className="two-col">
        {/* Payment Form */}
        <section className="card">
          <h2 className="card-title">
            <HandHeart size={20} />
            <span>{lang === 'am' ? 'አዲስ ስጦታ ያድርጉ' : 'Make a Sacred Contribution'}</span>
          </h2>

          {!user && (
            <div className="alert-success" style={{ marginBottom: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <span>
                {lang === 'am'
                  ? 'ስጦታ ለመስጠት እና ደረሰኝ ለማስቀመጥ መጀመሪያ ይግቡ።'
                  : 'Sign in with a Member account to submit and track your receipts.'}
              </span>
              <button type="button" className="btn btn-green btn-sm" onClick={() => setAuthModalOpen(true)}>
                {tr('navSignIn')}
              </button>
            </div>
          )}

          {error && (
            <div className="alert-error" style={{ marginBottom: 14 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="form-grid">
            <div className="field">
              <label>{tr('selectParish')}</label>
              <select className="select" value={parishId} onChange={(e) => setParishId(e.target.value)}>
                {parishes.map((p) => (
                  <option key={p.id} value={p.id}>
                    {lang === 'am' ? p.nameAm : p.name} ({p.city})
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label>{lang === 'am' ? 'የስጦታ ዓይነት' : 'Contribution Type'}</label>
              <div className="chip-row">
                {(['TITHE', 'OFFERING', 'VOW', 'BUILDING'] as ContributionType[]).map((ct) => (
                  <button
                    key={ct}
                    type="button"
                    className={`choice-chip ${type === ct ? 'selected' : ''}`}
                    onClick={() => setType(ct)}
                  >
                    {typeLabelMap[ct]}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <label>{tr('amountEtb')}</label>
              <div className="chip-row" style={{ marginBottom: 8 }}>
                {PRESET_AMOUNTS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    className={`choice-chip ${Number(amountEtb) === amt ? 'selected' : ''}`}
                    onClick={() => setAmountEtb(String(amt))}
                  >
                    {amt.toLocaleString()} ETB
                  </button>
                ))}
              </div>
              <input
                className="input"
                type="number"
                min={10}
                value={amountEtb}
                onChange={(e) => setAmountEtb(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label>{tr('paymentChannel')}</label>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: 10,
                }}
              >
                {GATEWAY_CARDS.map((gw) => {
                  const selected = paymentMethod === gw.id;
                  return (
                    <button
                      key={gw.id}
                      type="button"
                      onClick={() => setPaymentMethod(gw.id)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: '10px 12px',
                        borderRadius: 12,
                        textAlign: 'left',
                        cursor: 'pointer',
                        border: selected ? `2px solid ${gw.accent}` : '1px solid var(--border-soft)',
                        background: selected ? 'var(--green-100)' : 'var(--cream-50)',
                      }}
                    >
                      <span
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: 9,
                          background: gw.accent,
                          color: '#fff',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {gw.id === 'BANK_TRANSFER' ? (
                          <Building2 size={16} />
                        ) : gw.id === 'CHAPA' ? (
                          <CreditCard size={16} />
                        ) : (
                          <Smartphone size={16} />
                        )}
                      </span>
                      <span>
                        <div style={{ fontWeight: 800, fontSize: '0.84rem', color: 'var(--ink-900)' }}>
                          {lang === 'am' ? gw.titleAm : gw.titleEn}
                        </div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--ink-500)' }}>{gw.sub}</div>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="field">
              <label>
                {paymentMethod === 'BANK_TRANSFER'
                  ? lang === 'am'
                    ? 'የባንክ ሂሳብ / ማጣቀሻ'
                    : 'Bank Account / Ref'
                  : lang === 'am'
                    ? 'የሞባይል ዋሌት ስልክ ቁጥር'
                    : 'Mobile Wallet Phone Number'}
              </label>
              <input
                className="input"
                value={payerPhone}
                onChange={(e) => setPayerPhone(e.target.value)}
                placeholder="0911223344"
              />
            </div>

            {type === 'VOW' && (
              <div className="field">
                <label>{lang === 'am' ? 'የስለት ምክንያት' : 'Vow (Silet) Purpose'}</label>
                <input
                  className="input"
                  value={vowPurpose}
                  onChange={(e) => setVowPurpose(e.target.value)}
                  placeholder={lang === 'am' ? 'ምሳሌ፦ ለቅዱስ ሚካኤል በዓል ምስጋና' : 'e.g., Feast of St. Michael thanksgiving'}
                />
              </div>
            )}

            <div className="field">
              <label>{lang === 'am' ? 'ማስታወሻ (አማራጭ)' : 'Notes (Optional)'}</label>
              <input
                className="input"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={lang === 'am' ? 'ለመስከረም ወር አሥራት...' : 'Monthly stewardship note...'}
              />
            </div>

            <button type="submit" className="btn btn-gold" disabled={submitting}>
              <Sparkles size={16} />
              <span>
                {submitting
                  ? lang === 'am'
                    ? 'ክፍያ በመፈጸም ላይ...'
                    : 'Processing Gateway...'
                  : `${tr('confirmPayment')} (${Number(amountEtb || 0).toLocaleString()} ETB)`}
              </span>
            </button>
          </form>
        </section>

        {/* Personal History & Quick Verification */}
        <section className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h2 className="card-title" style={{ margin: 0 }}>
              <Receipt size={20} />
              <span>{lang === 'am' ? 'የእኔ የአሥራትና የመባዕ መዝገብ' : 'My Giving History & Receipts'}</span>
            </h2>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setVerifyModalOpen(true)}>
              <Search size={14} />
              <span>{tr('verifyBtn')}</span>
            </button>
          </div>

          {!user ? (
            <div style={{ padding: '26px 12px', textAlign: 'center', color: 'var(--ink-500)' }}>
              <p>
                {lang === 'am'
                  ? 'ያለፉትን የአሥራት ደረሰኞችዎን ለማየት ይግቡ። ወይም የማንኛውንም ደረሰኝ ትክክለኛነት ከላይ ያረጋግጡ።'
                  : 'Sign in to view your personal stewardship ledger, or verify any EOTC receipt code above.'}
              </p>
              <button type="button" className="btn btn-green btn-sm" onClick={() => setAuthModalOpen(true)}>
                {tr('navSignIn')}
              </button>
            </div>
          ) : contributions.length === 0 ? (
            <p style={{ color: 'var(--ink-500)' }}>
              {lang === 'am' ? 'እስካሁን የተመዘገበ ስጦታ የለም።' : 'No contributions recorded yet.'}
            </p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>{lang === 'am' ? 'ዓይነት' : 'Type'}</th>
                    <th>{lang === 'am' ? 'አጥቢያ' : 'Parish'}</th>
                    <th>{lang === 'am' ? 'መጠን' : 'Amount'}</th>
                    <th>{lang === 'am' ? 'ደረሰኝ' : 'Receipt'}</th>
                  </tr>
                </thead>
                <tbody>
                  {contributions.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <span className="badge badge-green">{typeLabelMap[c.type]}</span>
                        <div style={{ fontSize: '0.73rem', color: 'var(--ink-500)', marginTop: 3 }}>
                          {c.ethiopianDate}
                        </div>
                      </td>
                      <td>{lang === 'am' ? c.parishNameAm || c.parishName : c.parishName}</td>
                      <td>
                        <strong>{c.amountEtb.toLocaleString()} ETB</strong>
                        <div style={{ fontSize: '0.73rem', color: 'var(--ink-500)' }}>{c.paymentMethod}</div>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() =>
                            setActiveReceipt({
                              receiptCode: c.receiptCode,
                              donorName: c.donorName,
                              parishOrCampaign:
                                lang === 'am' ? c.parishNameAm || c.parishName || '' : c.parishName || '',
                              typeLabel: typeLabelMap[c.type],
                              amountEtb: c.amountEtb,
                              paymentMethod: c.paymentMethod,
                              paymentReference: c.paymentReference,
                              ethiopianDate: c.ethiopianDate,
                              notes: c.notes,
                              proofFileName: c.proofFileName,
                              proofDataUrl: c.proofDataUrl,
                            })
                          }
                        >
                          <CheckCircle2 size={13} color="var(--green-accent)" />
                          <span>{c.receiptCode}</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      <PaymentCheckoutModal
        checkout={checkout}
        busy={submitting}
        error={error}
        onCancel={() => setCheckout(null)}
        onConfirm={handleConfirmPayment}
      />

      <ReceiptModal receipt={activeReceipt} onClose={() => setActiveReceipt(null)} />
    </div>
  );
}
