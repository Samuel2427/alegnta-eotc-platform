import { useEffect, useState } from 'react';
import { Award, Download, Lock, Printer, ShieldCheck, X } from 'lucide-react';
import QRCode from 'qrcode';
import { formatEthiopianDate } from '@eotc/shared';
import { useApp } from '../context/AppContext.tsx';

export interface CertificateData {
  certificateCode: string;
  studentName: string;
  courseTitle: string;
  courseTitleAm: string;
  quizScore: number | null;
  completedAt: string | null;
}

export function CertificateModal({
  certificate,
  onClose,
}: {
  certificate: CertificateData | null;
  onClose: () => void;
}) {
  const { lang } = useApp();
  const [qrDataUrl, setQrDataUrl] = useState('');

  useEffect(() => {
    if (!certificate) return;
    let active = true;
    const verifyUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}/?verify-cert=${encodeURIComponent(certificate.certificateCode)}`
        : certificate.certificateCode;

    QRCode.toDataURL(verifyUrl, {
      width: 160,
      margin: 1,
      errorCorrectionLevel: 'H',
      color: { dark: '#0a4629', light: '#ffffff' },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [certificate]);

  if (!certificate) return null;

  const issuedDateObj = certificate.completedAt ? new Date(certificate.completedAt) : new Date();
  const issuedEtDate = formatEthiopianDate(issuedDateObj, lang);

  const handleDownloadPng = async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1400;
    canvas.height = 980;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Parchment background
    ctx.fillStyle = '#fdfaf0';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Outer emerald & inner gold frames
    ctx.strokeStyle = '#0e5b37';
    ctx.lineWidth = 18;
    ctx.strokeRect(28, 28, canvas.width - 56, canvas.height - 56);

    ctx.strokeStyle = '#d49b27';
    ctx.lineWidth = 5;
    ctx.strokeRect(54, 54, canvas.width - 108, canvas.height - 108);

    // Header
    ctx.fillStyle = '#0a4629';
    ctx.textAlign = 'center';
    ctx.font = 'bold 34px "Noto Sans Ethiopic", Georgia, serif';
    ctx.fillText('የኢትዮጵያ ኦርቶዶክስ ተዋሕዶ ቤተ ክርስቲያን', 700, 130);

    ctx.fillStyle = '#8f5f05';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.fillText('ETHIOPIAN ORTHODOX TEWAHEDO CHURCH · ALEGNTA SUNDAY SCHOOL', 700, 172);

    ctx.fillStyle = '#0e5b37';
    ctx.font = 'bold 46px "Noto Sans Ethiopic", Georgia, serif';
    ctx.fillText('የሰንበት ትምህርት ቤት የምስክር ወረቀት', 700, 250);

    ctx.fillStyle = '#5c6f62';
    ctx.font = '600 22px Georgia, serif';
    ctx.fillText('OFFICIAL CERTIFICATE OF SPIRITUAL COMPLETION', 700, 290);

    // Divider
    ctx.strokeStyle = '#d49b27';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(320, 320);
    ctx.lineTo(1080, 320);
    ctx.stroke();

    // Recipient
    ctx.fillStyle = '#38493e';
    ctx.font = '24px "Noto Sans Ethiopic", sans-serif';
    ctx.fillText('ይህ የምስክር ወረቀት ለ / This certifies that', 700, 385);

    ctx.fillStyle = '#0a4629';
    ctx.font = 'bold 52px Georgia, serif';
    ctx.fillText(certificate.studentName, 700, 455);

    ctx.fillStyle = '#38493e';
    ctx.font = '24px "Noto Sans Ethiopic", sans-serif';
    ctx.fillText('በተሳካ ሁኔታ አጠናቀዋል / has faithfully completed', 700, 520);

    ctx.fillStyle = '#8f5f05';
    ctx.font = 'bold 34px "Noto Sans Ethiopic", Georgia, serif';
    ctx.fillText(certificate.courseTitleAm, 700, 578);

    ctx.fillStyle = '#0e5b37';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.fillText(certificate.courseTitle, 700, 620);

    if (certificate.quizScore !== null) {
      ctx.fillStyle = '#16241b';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText(`Assessment Score: ${certificate.quizScore}%   ·   Date: ${issuedEtDate}`, 700, 680);
    }

    // Bottom Seal & Non-editable system badge
    ctx.textAlign = 'left';
    ctx.fillStyle = '#0a4629';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(`Certificate ID: ${certificate.certificateCode}`, 100, 795);
    ctx.fillStyle = '#5c6f62';
    ctx.font = '18px "Noto Sans Ethiopic", sans-serif';
    ctx.fillText('በአለኝታ ብሔራዊ ዲጂታል ሥርዓት ብቻ የተሰጠ (System-Issued · Non-Editable)', 100, 832);
    ctx.fillText('Scan QR code to verify originality online', 100, 864);

    if (qrDataUrl) {
      const img = new Image();
      img.onload = () => {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(1110, 725, 180, 180);
        ctx.strokeStyle = '#d49b27';
        ctx.lineWidth = 3;
        ctx.strokeRect(1110, 725, 180, 180);
        ctx.drawImage(img, 1120, 735, 160, 160);
        const link = document.createElement('a');
        link.download = `${certificate.certificateCode}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
      };
      img.src = qrDataUrl;
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-box"
        style={{ maxWidth: 760 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--green-accent)', fontWeight: 800 }}>
            <Award size={22} />
            <span>
              {lang === 'am' ? 'ኦፊሴላዊ የሰንበት ት/ቤት የምስክር ወረቀት' : 'Official Sunday School Certificate'}
            </span>
          </div>
          <button type="button" className="icon-circle-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {/* Ornamental Orthodox Certificate Frame */}
        <div
          style={{
            background: '#fdfaf0',
            color: '#16241b',
            border: '6px solid #0e5b37',
            borderRadius: 16,
            padding: 10,
            userSelect: 'none',
          }}
        >
          <div
            style={{
              border: '2px solid #d49b27',
              borderRadius: 10,
              padding: '26px 24px',
              textAlign: 'center',
              position: 'relative',
            }}
          >
            {/* System Non-Editable Seal Pill */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                background: '#e7f3ec',
                color: '#0a4629',
                border: '1px solid #0e5b37',
                padding: '4px 12px',
                borderRadius: 999,
                fontSize: '0.74rem',
                fontWeight: 800,
                marginBottom: 14,
              }}
            >
              <Lock size={12} />
              <span>
                {lang === 'am'
                  ? 'በአለኝታ ሥርዓት ብቻ የተሰጠ — የማይለወጥ ኦፊሴላዊ ሰነድ'
                  : 'System-Issued Official Certificate · Non-Editable'}
              </span>
            </div>

            <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0a4629' }}>
              የኢትዮጵያ ኦርቶዶክስ ተዋሕዶ ቤተ ክርስቲያን
            </div>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#8f5f05', letterSpacing: '0.08em', marginBottom: 12 }}>
              ETHIOPIAN ORTHODOX TEWAHEDO CHURCH · ALEGNTA
            </div>

            <h2 style={{ margin: '0 0 4px', fontSize: '1.6rem', color: '#0e5b37', fontWeight: 800 }}>
              {lang === 'am' ? 'የምስክር ወረቀት' : 'Certificate of Completion'}
            </h2>
            <div style={{ fontSize: '0.82rem', color: '#5c6f62', marginBottom: 16 }}>
              {lang === 'am' ? 'ይህ የምስክር ወረቀት የሚሰጠው ለ' : 'This official certificate is awarded to'}
            </div>

            <div
              style={{
                fontSize: '1.75rem',
                fontWeight: 800,
                color: '#0a4629',
                borderBottom: '2px solid #d49b27',
                display: 'inline-block',
                padding: '0 22px 4px',
                marginBottom: 14,
              }}
            >
              {certificate.studentName}
            </div>

            <div style={{ fontSize: '0.86rem', color: '#38493e', marginBottom: 8 }}>
              {lang === 'am'
                ? 'በሰንበት ትምህርት ቤት መርሐ ግብር በብቃት ስለተማሩና ስላጠናቀቁ'
                : 'for faithfully completing the Sunday School course'}
            </div>

            <div style={{ fontSize: '1.12rem', fontWeight: 800, color: '#8f5f05', marginBottom: 4 }}>
              {certificate.courseTitleAm}
            </div>
            <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#0e5b37', marginBottom: 18 }}>
              {certificate.courseTitle}
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 16,
                paddingTop: 14,
                borderTop: '1px dashed #d49b27',
                textAlign: 'left',
              }}
            >
              <div style={{ fontSize: '0.8rem', display: 'grid', gap: 4 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#0a4629', fontWeight: 800 }}>
                  <ShieldCheck size={15} />
                  <span style={{ fontFamily: 'monospace' }}>{certificate.certificateCode}</span>
                </div>
                {certificate.quizScore !== null && (
                  <div style={{ color: '#38493e' }}>
                    {lang === 'am' ? 'የፈተና ውጤት፦ ' : 'Assessment Score: '}
                    <strong>{certificate.quizScore}%</strong>
                  </div>
                )}
                <div style={{ color: '#5c6f62' }}>
                  {lang === 'am' ? 'ቀን፦ ' : 'Issued: '}
                  <strong>{issuedEtDate}</strong>
                </div>
                <div style={{ fontSize: '0.73rem', color: '#8f5f05', fontWeight: 700 }}>
                  {lang === 'am'
                    ? 'ትክክለኛነቱን ለማረጋገጥ QR ኮዱን ስካን ያድርጉ'
                    : 'Scan QR code to verify originality'}
                </div>
              </div>

              <div
                style={{
                  padding: 6,
                  background: '#ffffff',
                  border: '1.5px solid #d49b27',
                  borderRadius: 10,
                  flexShrink: 0,
                }}
              >
                {qrDataUrl && (
                  <img
                    src={qrDataUrl}
                    alt={`Verify Certificate ${certificate.certificateCode}`}
                    width={92}
                    height={92}
                    style={{ display: 'block' }}
                  />
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="no-print" style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => window.print()}>
            <Printer size={15} />
            <span>{lang === 'am' ? 'አትም' : 'Print'}</span>
          </button>
          <button type="button" className="btn btn-gold btn-sm" onClick={handleDownloadPng}>
            <Download size={15} />
            <span>{lang === 'am' ? 'የምስክር ወረቀት አውርድ (PNG)' : 'Download Certificate (PNG)'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
