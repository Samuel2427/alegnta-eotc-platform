import React, { useEffect, useState } from 'react';
import { CheckCircle2, Search, X } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { api } from '../lib/api.ts';

export function VerifyReceiptModal() {
  const { verifyModalOpen, setVerifyModalOpen, lang, tr } = useApp();
  const [code, setCode] = useState('EOTC-2019-8841');
  const [result, setResult] = useState<{
    verified: boolean;
    kind: string;
    record: Record<string, unknown>;
  } | null>(null);
  const [certResult, setCertResult] = useState<{
    verified: boolean;
    issuedBy: string;
    certificate: {
      certificateCode: string;
      quizScore: number;
      studentName: string;
      courseTitle: string;
      courseTitleAm: string;
    };
  } | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const verifyCert = params.get('verify-cert');
    if (verifyCert) {
      const cleaned = verifyCert.trim();
      setCode(cleaned);
      setVerifyModalOpen(true);
      api
        .verifyCertificate(cleaned)
        .then(setCertResult)
        .catch((err) => setError(err instanceof Error ? err.message : 'Certificate not found'));
      return;
    }
    const verifyParam = params.get('verify');
    if (verifyParam) {
      const cleaned = verifyParam.trim();
      setCode(cleaned);
      setVerifyModalOpen(true);
      api
        .verifyReceipt(cleaned)
        .then(setResult)
        .catch((err) => setError(err instanceof Error ? err.message : 'Receipt not found'));
    }
  }, [setVerifyModalOpen]);

  if (!verifyModalOpen) return null;

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setCertResult(null);
    setLoading(true);
    const trimmed = code.trim().toUpperCase();
    try {
      if (trimmed.startsWith('STB-')) {
        const res = await api.verifyCertificate(trimmed);
        setCertResult(res);
      } else {
        const res = await api.verifyReceipt(trimmed);
        setResult(res);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Record not found');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={() => setVerifyModalOpen(false)}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h2 style={{ margin: 0, color: 'var(--heading-accent)', fontSize: '1.2rem' }}>{tr('verifyReceipt')}</h2>
          <button className="icon-circle-btn" onClick={() => setVerifyModalOpen(false)}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleVerify} style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
          <input
            className="input"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder={tr('receiptPlaceholder')}
            required
          />
          <button type="submit" className="btn btn-green" disabled={loading}>
            <Search size={16} />
            {tr('verifyBtn')}
          </button>
        </form>

        {error && <div className="alert-error">{error}</div>}

        {result && (
          <div className="alert-success">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
              <CheckCircle2 size={18} />
              <strong>
                {lang === 'am' ? 'ደረሰኙ በቤተ ክርስቲያን መዝገብ ተረጋግጧል!' : 'Verified Official Church Receipt'}
              </strong>
            </div>
            <div style={{ fontSize: '0.84rem', display: 'grid', gap: 4 }}>
              <div>
                {lang === 'am' ? 'ኮድ፦ ' : 'Code: '}
                <strong>{String(result.record.receiptCode)}</strong>
              </div>
              <div>
                {lang === 'am' ? 'ሰጪ፦ ' : 'Donor: '}
                <strong>{String(result.record.donorName)}</strong>
              </div>
              <div>
                {lang === 'am' ? 'መጠን፦ ' : 'Amount: '}
                <strong>{Number(result.record.amountEtb).toLocaleString()} ETB</strong>
              </div>
              <div>
                {lang === 'am' ? 'አጥቢያ/መርሐ ግብር፦ ' : 'Parish/Campaign: '}
                <strong>
                  {String(result.record.parishName || result.record.campaignTitle || '')}
                </strong>
              </div>
              <div>
                {lang === 'am' ? 'ቀን፦ ' : 'Date: '}
                <strong>{String(result.record.ethiopianDate)}</strong>
              </div>
            </div>
          </div>
        )}
        {certResult && (
          <div className="alert-success">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
              <CheckCircle2 size={18} />
              <strong>
                {lang === 'am'
                  ? 'ኦሪጅናል በሲስተሙ የተሰጠ የምስክር ወረቀት መሆኑ ተረጋግጧል!'
                  : 'Verified Original System-Issued Certificate'}
              </strong>
            </div>
            <div style={{ fontSize: '0.84rem', display: 'grid', gap: 4 }}>
              <div>
                {lang === 'am' ? 'ኮድ፦ ' : 'Code: '}
                <strong>{certResult.certificate.certificateCode}</strong>
              </div>
              <div>
                {lang === 'am' ? 'ተማሪ፦ ' : 'Student: '}
                <strong>{certResult.certificate.studentName}</strong>
              </div>
              <div>
                {lang === 'am' ? 'ትምህርት፦ ' : 'Course: '}
                <strong>
                  {lang === 'am' ? certResult.certificate.courseTitleAm : certResult.certificate.courseTitle}
                </strong>
              </div>
              <div>
                {lang === 'am' ? 'ውጤት፦ ' : 'Score: '}
                <strong>{certResult.certificate.quizScore}%</strong>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
