import React, { useEffect, useState } from 'react';
import {
  FileCheck2,
  HeartHandshake,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import type {
  CharityCampaign,
  CharityCategory,
  CharityDisbursement,
  PaymentMethod,
} from '@eotc/shared';
import { PaymentCheckoutModal, type CheckoutConfirmationPayload, type CheckoutSummary } from '../components/PaymentCheckoutModal.tsx';
import { ReceiptModal, type ReceiptData } from '../components/ReceiptModal.tsx';
import { useApp } from '../context/AppContext.tsx';
import { api } from '../lib/api.ts';

export function CharityPage() {
  const { user, lang, tr } = useApp();
  const [campaigns, setCampaigns] = useState<CharityCampaign[]>([]);
  const [disbursements, setDisbursements] = useState<CharityDisbursement[]>([]);
  const [category, setCategory] = useState<string>('ALL');
  const [selectedCampaign, setSelectedCampaign] = useState<CharityCampaign | null>(null);
  const [donorName, setDonorName] = useState('');
  const [amountEtb, setAmountEtb] = useState('1000');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('TELEBIRR');
  const [message, setMessage] = useState('');
  const [checkout, setCheckout] = useState<CheckoutSummary | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);

  const loadData = (cat?: string) => {
    api
      .getCampaigns(cat && cat !== 'ALL' ? cat : undefined)
      .then((res) => {
        setCampaigns(res.campaigns);
        setDisbursements(res.disbursements);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadData(category);
  }, [category]);

  useEffect(() => {
    if (user?.fullName && !donorName) {
      setDonorName(user.fullName);
    }
  }, [user, donorName]);

  const categoryLabels: Record<string, { en: string; am: string }> = {
    ALL: { en: 'All Causes', am: 'ሁሉም መርሐ ግብሮች' },
    ABINET_EDUCATION: { en: 'Abinet Scholars', am: 'የአብነት ት/ቤት' },
    CLERGY_ELDER_CARE: { en: 'Clergy & Elders', am: 'ካህናትና አረጋውያን' },
    ORPHAN_FAMILY_AID: { en: 'Orphans & Families', am: 'ወላጅ አልባ ሕጻናት' },
    EMERGENCY_RELIEF: { en: 'Emergency Relief', am: 'አስቸኳይ ርዳታ' },
  };

  const handleDonate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCampaign) return;
    const numericAmount = Number(amountEtb);
    if (!Number.isFinite(numericAmount) || numericAmount < 10) {
      setError(lang === 'am' ? 'እባክዎ ትክክለኛ መጠን (ቢያንስ 10 ብር) ያስገቡ።' : 'Please enter at least 10 ETB.');
      return;
    }
    setError('');
    setCheckout({
      kind: 'CHARITY',
      campaignId: selectedCampaign.id,
      notes: message || undefined,
      recipientTitle: lang === 'am' ? selectedCampaign.titleAm : selectedCampaign.title,
      contributionLabel: lang === 'am' ? 'የበጎ አድራጎት ድጋፍ' : 'Church Charity Support',
      amountEtb: numericAmount,
      paymentMethod,
      payerAccount: user?.phone || donorName || '',
    });
  };

  const handleConfirmCharityPayment = async ({
    gatewayNote,
    proofFileName,
    proofDataUrl,
    verifiedRecord,
  }: CheckoutConfirmationPayload) => {
    if (!selectedCampaign) return;
    setError('');
    setBusy(true);
    try {
      const camTitle = lang === 'am' ? selectedCampaign.titleAm : selectedCampaign.title;
      const d = verifiedRecord
        ? (verifiedRecord as {
            receiptCode: string;
            donorName: string;
            amountEtb: number;
            paymentMethod: PaymentMethod;
            ethiopianDate: string;
            message?: string | null;
            proofFileName?: string | null;
            proofDataUrl?: string | null;
          })
        : (
            await api.donateToCampaign(selectedCampaign.id, {
              amountEtb: Number(amountEtb),
              paymentMethod,
              donorName: donorName || undefined,
              message: [message, gatewayNote].filter(Boolean).join(' · ') || undefined,
              proofFileName,
              proofDataUrl,
            })
          ).donation;
      setCheckout(null);
      setSelectedCampaign(null);
      setMessage('');
      loadData(category);
      setReceipt({
        receiptCode: d.receiptCode,
        donorName: d.donorName,
        parishOrCampaign: camTitle,
        typeLabel: lang === 'am' ? 'የበጎ አድራጎት ድጋፍ' : 'Church Charity Support',
        amountEtb: d.amountEtb,
        paymentMethod: d.paymentMethod,
        ethiopianDate: d.ethiopianDate,
        notes: d.message,
        proofFileName: d.proofFileName,
        proofDataUrl: d.proofDataUrl,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Donation failed');
    } finally {
      setBusy(false);
    }
  };

  const isStaff = Boolean(
    user && ['NATIONAL_ADMIN', 'DIOCESE_ADMIN', 'PARISH_ADMIN', 'TEACHER'].includes(user.role),
  );

  return (
    <div className="container page-shell">
      <div className="page-header">
        <div>
          <h1>{lang === 'am' ? 'የቤተ ክርስቲያን በጎ አድራጎት ድጋፍ' : 'Verified Church Charity Support'}</h1>
          <p>
            {lang === 'am'
              ? 'ለአብነት ተማሪዎች፣ ለአረጋውያን ካህናት፣ ለወላጅ አልባ ሕጻናት እና ለገጠር አጥቢያዎች በግልጽ የኦዲት ክትትል ቀጥታ ድጋፍ ያድርጉ።'
              : 'Directly support Abinet scholars, retired clergy, vulnerable families, and rural relief with audited disbursement records.'}
          </p>
        </div>
      </div>

      <div className="chip-row" style={{ marginBottom: 20 }}>
        {(['ALL', 'ABINET_EDUCATION', 'CLERGY_ELDER_CARE', 'ORPHAN_FAMILY_AID', 'EMERGENCY_RELIEF'] as Array<
          'ALL' | CharityCategory
        >).map((cat) => (
          <button
            key={cat}
            type="button"
            className={`choice-chip ${category === cat ? 'selected' : ''}`}
            onClick={() => setCategory(cat)}
          >
            {lang === 'am' ? categoryLabels[cat].am : categoryLabels[cat].en}
          </button>
        ))}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
          gap: 20,
          marginBottom: 30,
        }}
      >
        {campaigns.map((cam) => {
          const pct = Math.min(
            100,
            Math.round((cam.raisedAmountEtb / Math.max(1, cam.targetAmountEtb)) * 100),
          );
          const isStaff = Boolean(
    user && ['NATIONAL_ADMIN', 'DIOCESE_ADMIN', 'PARISH_ADMIN', 'TEACHER'].includes(user.role),
  );

  return (
            <article key={cam.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span className="badge badge-gold">
                  {lang === 'am' ? categoryLabels[cam.category]?.am : categoryLabels[cam.category]?.en}
                </span>
                <span className="badge badge-green">
                  <ShieldCheck size={12} /> {cam.verifiedBy.split(' ').slice(0, 2).join(' ')}
                </span>
              </div>

              <h3 style={{ margin: 0, color: 'var(--heading-accent)', fontSize: '1.08rem' }}>
                {lang === 'am' ? cam.titleAm : cam.title}
              </h3>

              <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--ink-500)', flex: 1 }}>
                {lang === 'am' ? cam.descriptionAm : cam.description}
              </p>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: 5 }}>
                  <strong>{cam.raisedAmountEtb.toLocaleString()} ETB</strong>
                  <span style={{ color: 'var(--ink-500)' }}>
                    {pct}% {lang === 'am' ? 'ከ' : 'of'} {cam.targetAmountEtb.toLocaleString()} ETB
                  </span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${pct}%` }} />
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.78rem',
                  color: 'var(--ink-700)',
                  background: 'var(--cream-50)',
                  padding: '8px 10px',
                  borderRadius: 10,
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Users size={14} color="var(--green-accent)" />
                  {cam.beneficiaryCount} {lang === 'am' ? 'ተጠቃሚዎች' : 'Beneficiaries'}
                </span>
                <span>
                  {lang === 'am' ? 'ለተጠቃሚ የደረሰ፦ ' : 'Disbursed: '}
                  <strong>{cam.disbursedAmountEtb.toLocaleString()} ETB</strong>
                </span>
              </div>

              <button
                type="button"
                className="btn btn-green"
                onClick={() => {
                  setError('');
                  setSelectedCampaign(cam);
                }}
              >
                <HeartHandshake size={16} />
                <span>{tr('donateNow')}</span>
              </button>
            </article>
          );
        })}
      </div>

      {/* Transparent Disbursement Audit Log (Staff / Admin only) */}
      {isStaff && disbursements.length > 0 && (
        <section className="card">
          <h2 className="card-title">
            <FileCheck2 size={20} />
            <span>{tr('disbursementAudit')}</span>
          </h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{lang === 'am' ? 'ቀን (ዓ.ም.)' : 'Ethiopian Date'}</th>
                  <th>{lang === 'am' ? 'መርሐ ግብር' : 'Campaign'}</th>
                  <th>{lang === 'am' ? 'ተቀባይ እና ዓላማ' : 'Recipient & Purpose'}</th>
                  <th>{lang === 'am' ? 'ወጪ መጠን' : 'Amount Disbursed'}</th>
                  <th>{lang === 'am' ? 'ያጸደቀው / ሰነድ' : 'Approved By / Ref'}</th>
                </tr>
              </thead>
              <tbody>
                {disbursements.map((d) => (
                  <tr key={d.id}>
                    <td>{d.ethiopianDate}</td>
                    <td>
                      <strong>{d.campaignTitle}</strong>
                    </td>
                    <td>
                      <div style={{ fontWeight: 700 }}>{d.recipientGroup}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--ink-500)' }}>{d.purpose}</div>
                    </td>
                    <td>
                      <strong style={{ color: 'var(--green-accent)' }}>{d.amountEtb.toLocaleString()} ETB</strong>
                    </td>
                    <td>
                      <div>{d.approvedBy}</div>
                      <span className="badge badge-green" style={{ marginTop: 4, fontFamily: 'monospace' }}>
                        {d.referenceDoc}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Donate Modal */}
      {selectedCampaign && (
        <div className="modal-backdrop" onClick={() => setSelectedCampaign(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h2 style={{ margin: 0, color: 'var(--heading-accent)', fontSize: '1.15rem' }}>
                {lang === 'am' ? selectedCampaign.titleAm : selectedCampaign.title}
              </h2>
              <button className="icon-circle-btn" onClick={() => setSelectedCampaign(null)}>
                <X size={18} />
              </button>
            </div>

            {error && (
              <div className="alert-error" style={{ marginBottom: 12 }}>
                {error}
              </div>
            )}

            <form onSubmit={handleDonate} className="form-grid">
              <div className="field">
                <label>{lang === 'am' ? 'የለጋሽ ስም' : 'Donor Name'}</label>
                <input
                  className="input"
                  value={donorName}
                  onChange={(e) => setDonorName(e.target.value)}
                  placeholder={lang === 'am' ? 'ሙሉ ስም (ወይም ለበጎ ፈቃድ)' : 'Your name'}
                />
              </div>

              <div className="field">
                <label>{tr('amountEtb')}</label>
                <div className="chip-row" style={{ marginBottom: 8 }}>
                  {[500, 1000, 2500, 5000].map((v) => (
                    <button
                      key={v}
                      type="button"
                      className={`choice-chip ${Number(amountEtb) === v ? 'selected' : ''}`}
                      onClick={() => setAmountEtb(String(v))}
                    >
                      {v.toLocaleString()} ETB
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
                <div className="chip-row">
                  {(['TELEBIRR', 'CBE_BIRR', 'CHAPA', 'BANK_TRANSFER'] as PaymentMethod[]).map((pm) => (
                    <button
                      key={pm}
                      type="button"
                      className={`choice-chip ${paymentMethod === pm ? 'selected' : ''}`}
                      onClick={() => setPaymentMethod(pm)}
                    >
                      {pm.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>

              <div className="field">
                <label>{lang === 'am' ? 'መልእክት / ጸሎት (አማራጭ)' : 'Blessing / Message (Optional)'}</label>
                <input
                  className="input"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-gold" disabled={busy}>
                {busy
                  ? lang === 'am'
                    ? 'በመፈጸም ላይ...'
                    : 'Processing...'
                  : `${tr('donateNow')} (${Number(amountEtb || 0).toLocaleString()} ETB)`}
              </button>
            </form>
          </div>
        </div>
      )}

      <PaymentCheckoutModal
        checkout={checkout}
        busy={busy}
        error={error}
        onCancel={() => setCheckout(null)}
        onConfirm={handleConfirmCharityPayment}
      />

      <ReceiptModal receipt={receipt} onClose={() => setReceipt(null)} />
    </div>
  );
}
