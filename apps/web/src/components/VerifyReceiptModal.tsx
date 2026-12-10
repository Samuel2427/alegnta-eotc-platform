import React, { useEffect, useState } from 'react';
import { CheckCircle2, FileImage, Search, ShieldAlert, Upload, X } from 'lucide-react';
import jsQR from 'jsqr';
import { useApp } from '../context/AppContext.tsx';
import { api } from '../lib/api.ts';

function extractVerificationCode(qrText: string): string {
  const trimmed = qrText.trim();
  try {
    const parsed = new URL(trimmed);
    const cert = parsed.searchParams.get('verify-cert');
    if (cert) return cert.trim().toUpperCase();
    const rec = parsed.searchParams.get('verify');
    if (rec) return rec.trim().toUpperCase();
  } catch {
    // Not a URL; treat as raw receipt/certificate code
  }
  return trimmed.toUpperCase();
}

export function VerifyReceiptModal() {
  const { verifyModalOpen, setVerifyModalOpen, lang, tr } = useApp();
  const [code, setCode] = useState('EOTC-2019-8841');
  const [previewUrl, setPreviewUrl] = useState('');
  const [previewName, setPreviewName] = useState('');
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

  const runVerification = async (rawCode: string) => {
    const trimmed = rawCode.trim().toUpperCase();
    setError('');
    setResult(null);
    setCertResult(null);
    if (!trimmed) {
      setError(lang === 'am' ? 'እባክዎ የደረሰኝ ቁጥር ወይም ፎቶ ያስገቡ።' : 'Please enter a code or upload a QR photo.');
      return;
    }
    setLoading(true);
    try {
      if (trimmed.startsWith('STB-')) {
        const res = await api.verifyCertificate(trimmed);
        setCertResult(res);
      } else {
        const res = await api.verifyReceipt(trimmed);
        setResult(res);
      }
    } catch (err) {
      setError(
        lang === 'am'
          ? `✗ ትክክለኛ አይደለም — "${trimmed}" በቤተ ክርስቲያን መዝገብ ውስጥ አልተገኘም።`
          : err instanceof Error
            ? `✗ Not Authentic — ${err.message}`
            : '✗ Not Authentic — No verified record found.',
      );
    } finally {
      setLoading(false);
    }
  };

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
    await runVerification(code);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setResult(null);
    setCertResult(null);
    setPreviewName(file.name);

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      setPreviewUrl(dataUrl);
      if (!dataUrl) return;

      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const decoded = jsQR(imageData.data, imageData.width, imageData.height);

        if (!decoded?.data) {
          setError(
            lang === 'am'
              ? '✗ በዚህ ፎቶ ውስጥ ትክክለኛ የአለኝታ QR ኮድ አልተገኘም (ትክክለኛ ደረሰኝ/ሰነድ አይደለም)።'
              : '✗ No valid Alegnta QR code was detected in this photo (cannot verify authenticity).',
          );
          return;
        }

        const extracted = extractVerificationCode(decoded.data);
        setCode(extracted);
        void runVerification(extracted);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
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

        {/* Option 1: Verify by Receipt / Certificate Code */}
        <form onSubmit={handleVerify} style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
          <input
            className="input"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder={tr('receiptPlaceholder')}
          />
          <button type="submit" className="btn btn-green" disabled={loading}>
            <Search size={16} />
            {tr('verifyBtn')}
          </button>
        </form>

        {/* Option 2: Verify by Uploading Receipt / Certificate Photo */}
        <div style={{ marginBottom: 14 }}>
          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              padding: '12px 14px',
              borderRadius: 12,
              border: '1.5px dashed var(--green-accent)',
              background: 'var(--cream-50)',
              color: 'var(--ink-700)',
              cursor: 'pointer',
              fontSize: '0.84rem',
              fontWeight: 700,
            }}
          >
            <Upload size={16} color="var(--green-accent)" />
            <span>
              {lang === 'am'
                ? 'ወይም የደረሰኝ / የምስክር ወረቀት ፎቶ (QR) ያስገቡ'
                : 'Or Upload Receipt / Certificate Photo (QR Scan)'}
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              style={{ display: 'none' }}
            />
          </label>

          {previewUrl && (
            <div
              style={{
                marginTop: 8,
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '8px 10px',
                borderRadius: 10,
                background: 'var(--cream-50)',
                border: '1px solid var(--border-soft)',
              }}
            >
              <img
                src={previewUrl}
                alt={previewName}
                style={{ width: 44, height: 44, borderRadius: 8, objectFit: 'cover' }}
              />
              <div style={{ fontSize: '0.8rem', color: 'var(--ink-700)', fontWeight: 600 }}>
                <FileImage size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                {previewName}
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="alert-error" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldAlert size={18} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        {result && (
          <div className="alert-success">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
              <CheckCircle2 size={18} />
              <strong>
                {lang === 'am'
                  ? '✓ ትክክለኛ እና በቤተ ክርስቲያን መዝገብ የተረጋገጠ ደረሰኝ ነው!'
                  : '✓ Authentic & Verified Official Church Receipt!'}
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
                  ? '✓ ኦሪጅናል በሲስተሙ የተሰጠ የምስክር ወረቀት መሆኑ ተረጋግጧል!'
                  : '✓ Verified Original System-Issued Certificate!'}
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
