import React, { useState } from 'react';
import {
  Building2,
  Check,
  Copy,
  CreditCard,
  FileImage,
  Lock,
  ShieldCheck,
  Smartphone,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { PaymentMethod } from '@eotc/shared';
import { useApp } from '../context/AppContext.tsx';

export interface CheckoutSummary {
  recipientTitle: string;
  contributionLabel: string;
  amountEtb: number;
  paymentMethod: PaymentMethod;
  payerAccount: string;
}

const GATEWAY_INFO: Record<
  PaymentMethod,
  {
    nameEn: string;
    nameAm: string;
    accent: string;
    merchantCode: string;
    bankName: string;
    accountNo: string;
    ussd: string;
  }
> = {
  TELEBIRR: {
    nameEn: 'telebirr Pay',
    nameAm: 'ቴሌብር (telebirr)',
    accent: '#009fe3',
    merchantCode: 'EOTC-8810',
    bankName: 'Ethio telecom telebirr',
    accountNo: '8810 (Shortcode)',
    ussd: '*127#',
  },
  CBE_BIRR: {
    nameEn: 'CBE Birr Wallet',
    nameAm: 'ሲቢኢ ብር (CBE Birr)',
    accent: '#6f2c91',
    merchantCode: '881100',
    bankName: 'Commercial Bank of Ethiopia',
    accountNo: '881100 (Bill Pay)',
    ussd: '*847#',
  },
  CHAPA: {
    nameEn: 'Chapa Secure Checkout',
    nameAm: 'ቻፓ (Chapa Checkout)',
    accent: '#0e5b37',
    merchantCode: 'CHAPA-EOTC-01',
    bankName: 'Chapa Payment Gateway',
    accountNo: 'Instant Online Gateway',
    ussd: 'Web / Card / Wallet',
  },
  BANK_TRANSFER: {
    nameEn: 'Direct Bank Transfer',
    nameAm: 'ቀጥታ የባንክ ዝውውር',
    accent: '#b87f14',
    merchantCode: 'CBE-1000248819201',
    bankName: 'Commercial Bank of Ethiopia (CBE)',
    accountNo: '1000248819201',
    ussd: 'CBE Mobile / Branch',
  },
};

export interface CheckoutConfirmationPayload {
  gatewayNote: string;
  proofFileName?: string;
  proofDataUrl?: string;
}

export function PaymentCheckoutModal({
  checkout,
  busy,
  error,
  onCancel,
  onConfirm,
}: {
  checkout: CheckoutSummary | null;
  busy: boolean;
  error: string;
  onCancel: () => void;
  onConfirm: (payload: CheckoutConfirmationPayload) => Promise<void>;
}) {
  const { lang } = useApp();
  const [otpOrRef, setOtpOrRef] = useState('');
  const [chapaRail, setChapaRail] = useState('telebirr');
  const [copied, setCopied] = useState(false);
  const [proofFileName, setProofFileName] = useState('');
  const [proofDataUrl, setProofDataUrl] = useState('');
  const [fileError, setFileError] = useState('');

  if (!checkout) return null;

  const info = GATEWAY_INFO[checkout.paymentMethod];

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(info.accountNo).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError('');
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setFileError(
        lang === 'am' ? 'የፋይሉ መጠን ከ4MB መብለጥ የለበትም።' : 'File must be smaller than 4 MB.',
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setProofFileName(file.name);
      setProofDataUrl(typeof reader.result === 'string' ? reader.result : '');
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const detail =
      checkout.paymentMethod === 'CHAPA'
        ? `Chapa (${chapaRail})`
        : otpOrRef.trim()
          ? `Ref/OTP: ${otpOrRef.trim()}`
          : info.merchantCode;
    await onConfirm({
      gatewayNote: detail,
      proofFileName: proofFileName || undefined,
      proofDataUrl: proofDataUrl || undefined,
    });
    setOtpOrRef('');
    setProofFileName('');
    setProofDataUrl('');
  };

  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        {/* Gateway Branded Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingBottom: 14,
            marginBottom: 16,
            borderBottom: '1px solid var(--border-soft)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                background: info.accent,
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {checkout.paymentMethod === 'BANK_TRANSFER' ? (
                <Building2 size={20} />
              ) : checkout.paymentMethod === 'CHAPA' ? (
                <CreditCard size={20} />
              ) : (
                <Smartphone size={20} />
              )}
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--heading-accent)' }}>
                {lang === 'am' ? info.nameAm : info.nameEn}
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--ink-500)' }}>
                {info.bankName} · {info.ussd}
              </div>
            </div>
          </div>
          <button type="button" className="icon-circle-btn" onClick={onCancel} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {/* Summary Card */}
        <div
          style={{
            background: 'var(--cream-50)',
            border: '1px solid var(--border-soft)',
            borderRadius: 14,
            padding: 14,
            marginBottom: 16,
            display: 'grid',
            gap: 8,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem' }}>
            <span style={{ color: 'var(--ink-500)' }}>
              {lang === 'am' ? 'ተቀባይ' : 'Recipient'}
            </span>
            <strong style={{ textAlign: 'right', color: 'var(--ink-900)' }}>
              {checkout.recipientTitle}
            </strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem' }}>
            <span style={{ color: 'var(--ink-500)' }}>
              {lang === 'am' ? 'ዓላማ' : 'Purpose'}
            </span>
            <strong style={{ color: 'var(--gold-text)' }}>{checkout.contributionLabel}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem' }}>
            <span style={{ color: 'var(--ink-500)' }}>
              {lang === 'am' ? 'የቤተ ክርስቲያን መለያ' : 'Church Merchant / Acct'}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <strong style={{ fontFamily: 'monospace' }}>{info.accountNo}</strong>
              <button
                type="button"
                onClick={handleCopy}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--green-accent)',
                  padding: 0,
                  display: 'inline-flex',
                }}
                title="Copy account"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
              </button>
            </span>
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingTop: 8,
              borderTop: '1px solid var(--border-soft)',
            }}
          >
            <span style={{ fontWeight: 700, color: 'var(--ink-700)' }}>
              {lang === 'am' ? 'ጠቅላላ ክፍያ' : 'Total Payable'}
            </span>
            <strong style={{ fontSize: '1.3rem', color: 'var(--heading-accent)' }}>
              {checkout.amountEtb.toLocaleString()} ETB
            </strong>
          </div>
        </div>

        {error && (
          <div className="alert-error" style={{ marginBottom: 12 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-grid">
          {checkout.paymentMethod === 'CHAPA' ? (
            <div className="field">
              <label>{lang === 'am' ? 'በቻፓ የክፍያ አማራጭ ይምረጡ' : 'Select Chapa Payment Rail'}</label>
              <div className="chip-row">
                {[
                  { id: 'telebirr', label: 'telebirr' },
                  { id: 'cbebirr', label: 'CBE Birr' },
                  { id: 'amole', label: 'Amole' },
                  { id: 'card', label: 'Visa / Mastercard' },
                ].map((rail) => (
                  <button
                    key={rail.id}
                    type="button"
                    className={`choice-chip ${chapaRail === rail.id ? 'selected' : ''}`}
                    onClick={() => setChapaRail(rail.id)}
                  >
                    {rail.label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="field">
              <label>
                {checkout.paymentMethod === 'BANK_TRANSFER'
                  ? lang === 'am'
                    ? 'የባንክ ትራንዛክሽን ቁጥር (FT / Reference)'
                    : 'Bank Transfer Reference (FT / Receipt No.)'
                  : lang === 'am'
                    ? `የማረጋገጫ ኮድ / PIN (${checkout.payerAccount || 'Mobile Wallet'})`
                    : `SMS Verification Code / PIN (${checkout.payerAccount || 'Mobile Wallet'})`}
              </label>
              <input
                className="input"
                value={otpOrRef}
                onChange={(e) => setOtpOrRef(e.target.value)}
                placeholder={
                  checkout.paymentMethod === 'BANK_TRANSFER'
                    ? 'FT26120900142'
                    : lang === 'am'
                      ? 'ባለ 6 አሃዝ ኮድ ያስገቡ (ለምሳሌ 123456)'
                      : 'Enter 6-digit confirmation code (e.g. 123456)'
                }
                required
              />
            </div>
          )}

          {/* Payment Screenshot / Receipt Document Upload */}
          <div className="field">
            <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <FileImage size={14} />
              <span>
                {lang === 'am'
                  ? 'የክፍያ ማረጋገጫ ስክሪንሾት / ሰነድ ያስገቡ'
                  : 'Upload Payment Screenshot / Receipt Document'}
              </span>
            </label>

            {!proofDataUrl ? (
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
                    ? 'ስክሪንሾት (PNG/JPG) ወይም PDF ይምረጡ'
                    : 'Choose Screenshot (PNG/JPG) or PDF'}
                </span>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                />
              </label>
            ) : (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  padding: '8px 12px',
                  borderRadius: 12,
                  border: '1px solid var(--border-soft)',
                  background: 'var(--green-100)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  {proofDataUrl.startsWith('data:image/') ? (
                    <img
                      src={proofDataUrl}
                      alt={proofFileName}
                      style={{ width: 42, height: 42, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }}
                    />
                  ) : (
                    <FileImage size={22} color="var(--green-accent)" />
                  )}
                  <span
                    style={{
                      fontSize: '0.82rem',
                      fontWeight: 700,
                      color: 'var(--heading-accent)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {proofFileName}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setProofFileName('');
                    setProofDataUrl('');
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: '#d32f2f',
                    display: 'inline-flex',
                  }}
                  title="Remove"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            )}
            {fileError && (
              <div style={{ color: '#d32f2f', fontSize: '0.78rem', marginTop: 4 }}>{fileError}</div>
            )}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: '0.78rem',
              color: 'var(--ink-500)',
            }}
          >
            <Lock size={13} color="var(--green-accent)" />
            <span>
              {lang === 'am'
                ? 'ክፍያው እንደተረጋገጠ በቀጥታ የተረጋገጠ የQR ዲጂታል ደረሰኝ ይዘጋጃል።'
                : 'Verified digital QR receipt is issued immediately upon confirmation.'}
            </span>
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
            <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={onCancel}>
              {lang === 'am' ? 'ተመለስ' : 'Cancel'}
            </button>
            <button type="submit" className="btn btn-gold" style={{ flex: 1.4 }} disabled={busy}>
              <ShieldCheck size={16} />
              <span>
                {busy
                  ? lang === 'am'
                    ? 'በማረጋገጥ ላይ...'
                    : 'Verifying Payment...'
                  : lang === 'am'
                    ? `ክፍያውን አረጋግጥ (${checkout.amountEtb.toLocaleString()} ብር)`
                    : `Authorize & Pay ${checkout.amountEtb.toLocaleString()} ETB`}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
