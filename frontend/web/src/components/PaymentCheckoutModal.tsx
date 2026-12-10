import React, { useEffect, useState } from 'react';
import {
  Building2,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  ExternalLink,
  FileImage,
  Lock,
  ShieldCheck,
  Smartphone,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { ContributionType, PaymentMethod } from '@eotc/shared';
import { useApp } from '../context/AppContext.tsx';
import { api } from '../lib/api.ts';

export interface CheckoutSummary {
  kind: 'CONTRIBUTION' | 'CHARITY';
  parishId?: string;
  campaignId?: string;
  contributionType?: ContributionType;
  vowPurpose?: string;
  notes?: string;
  recipientTitle: string;
  contributionLabel: string;
  amountEtb: number;
  paymentMethod: PaymentMethod;
  payerAccount: string;
}

export interface CheckoutConfirmationPayload {
  gatewayNote: string;
  proofFileName?: string;
  proofDataUrl?: string;
  verifiedRecord?: Record<string, unknown>;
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
    nameEn: 'telebirr Phone Push (via Chapa)',
    nameAm: 'ቴሌብር (ወደ ስልክ የሚላክ ክፍያ)',
    accent: '#009fe3',
    merchantCode: 'EOTC-8810',
    bankName: 'Ethio telecom telebirr',
    accountNo: '8810 (Shortcode)',
    ussd: '*127#',
  },
  CBE_BIRR: {
    nameEn: 'CBE Birr Wallet Push (via Chapa)',
    nameAm: 'ሲቢኢ ብር (ወደ ስልክ የሚላክ ክፍያ)',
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
  const [phone, setPhone] = useState('');
  const [bankRef, setBankRef] = useState('');
  const [copied, setCopied] = useState(false);
  const [proofFileName, setProofFileName] = useState('');
  const [proofDataUrl, setProofDataUrl] = useState('');
  const [fileError, setFileError] = useState('');

  const [gatewayMode, setGatewayMode] = useState<'LIVE_CHAPA' | 'SANDBOX'>('SANDBOX');
  const [initiated, setInitiated] = useState<{
    mode: 'LIVE_CHAPA' | 'SANDBOX';
    txRef: string;
    checkoutUrl: string | null;
    message: string;
  } | null>(null);
  const [localError, setLocalError] = useState('');
  const [localBusy, setLocalBusy] = useState(false);

  useEffect(() => {
    if (checkout) {
      setPhone(checkout.payerAccount || '');
      setInitiated(null);
      setLocalError('');
      api
        .getPaymentConfig()
        .then((cfg) => setGatewayMode(cfg.mode))
        .catch(() => {});
    }
  }, [checkout]);

  if (!checkout) return null;

  const info = GATEWAY_INFO[checkout.paymentMethod];
  const isMobileOrChapa = checkout.paymentMethod !== 'BANK_TRANSFER';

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

  const handleInitiatePhonePush = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    setLocalBusy(true);
    try {
      const res = await api.initiateChapaPayment({
        kind: checkout.kind,
        parishId: checkout.parishId,
        campaignId: checkout.campaignId,
        type: checkout.contributionType,
        amountEtb: checkout.amountEtb,
        paymentMethod: checkout.paymentMethod,
        phone: phone.trim(),
        vowPurpose: checkout.vowPurpose,
        notes: checkout.notes,
        proofFileName: proofFileName || undefined,
        proofDataUrl: proofDataUrl || undefined,
      });
      setInitiated(res);
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Unable to send payment request.');
    } finally {
      setLocalBusy(false);
    }
  };

  const handleVerifyAndComplete = async () => {
    if (!initiated) return;
    setLocalError('');
    setLocalBusy(true);
    try {
      const verified = await api.verifyChapaPayment(initiated.txRef);
      await onConfirm({
        gatewayNote: `Ref: ${initiated.txRef}`,
        proofFileName: proofFileName || undefined,
        proofDataUrl: proofDataUrl || undefined,
        verifiedRecord: verified.record,
      });
      setProofFileName('');
      setProofDataUrl('');
      setInitiated(null);
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setLocalBusy(false);
    }
  };

  const handleBankSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onConfirm({
      gatewayNote: bankRef.trim() ? `Bank FT: ${bankRef.trim()}` : info.merchantCode,
      proofFileName: proofFileName || undefined,
      proofDataUrl: proofDataUrl || undefined,
    });
    setBankRef('');
    setProofFileName('');
    setProofDataUrl('');
  };

  const combinedError = localError || error;
  const isBusy = localBusy || busy;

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
            marginBottom: 14,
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

        {/* Live vs Sandbox Status */}
        {isMobileOrChapa && (
          <div
            style={{
              marginBottom: 12,
              padding: '8px 12px',
              borderRadius: 10,
              fontSize: '0.78rem',
              fontWeight: 700,
              background: gatewayMode === 'LIVE_CHAPA' ? 'var(--green-100)' : 'var(--gold-100)',
              color: gatewayMode === 'LIVE_CHAPA' ? 'var(--green-accent)' : 'var(--gold-text)',
            }}
          >
            {gatewayMode === 'LIVE_CHAPA'
              ? lang === 'am'
                ? '✓ ቀጥታ ከChapa / telebirr ጋር ተገናኝቷል — ወደ ስልክዎ የክፍያ ጥያቄ ይላካል።'
                : '✓ Live Chapa / telebirr Gateway Connected — Real phone prompt enabled.'
              : lang === 'am'
                ? '⚠ የሙከራ ሁነታ (Sandbox) — ወደ እውነተኛ ስልክ ጥያቄ ለመላክ በapps/api/.env ውስጥ CHAPA_SECRET_KEY ያስገቡ።'
                : '⚠ Sandbox Mode — Add CHAPA_SECRET_KEY in apps/api/.env to push real prompts to your phone.'}
          </div>
        )}

        {/* Summary Card */}
        <div
          style={{
            background: 'var(--cream-50)',
            border: '1px solid var(--border-soft)',
            borderRadius: 14,
            padding: 14,
            marginBottom: 14,
            display: 'grid',
            gap: 8,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem' }}>
            <span style={{ color: 'var(--ink-500)' }}>{lang === 'am' ? 'ተቀባይ' : 'Recipient'}</span>
            <strong style={{ textAlign: 'right', color: 'var(--ink-900)' }}>{checkout.recipientTitle}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem' }}>
            <span style={{ color: 'var(--ink-500)' }}>{lang === 'am' ? 'ዓላማ' : 'Purpose'}</span>
            <strong style={{ color: 'var(--gold-text)' }}>{checkout.contributionLabel}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem' }}>
            <span style={{ color: 'var(--ink-500)' }}>
              {lang === 'am' ? 'የቤተ ክርስቲያን መለያ' : 'Merchant / Account'}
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

        {combinedError && (
          <div className="alert-error" style={{ marginBottom: 12 }}>
            {combinedError}
          </div>
        )}

        {isMobileOrChapa ? (
          !initiated ? (
            <form onSubmit={handleInitiatePhonePush} className="form-grid">
              <div className="field">
                <label>
                  {lang === 'am'
                    ? 'የክፍያ ስልክ ቁጥር (telebirr / CBE Birr)'
                    : 'Your Ethiopian Phone Number (telebirr / CBE Birr)'}
                </label>
                <input
                  className="input"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0911223344"
                  required
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', color: 'var(--ink-500)' }}>
                <Lock size={13} color="var(--green-accent)" />
                <span>
                  {lang === 'am'
                    ? 'ቁጥሩን ሲልኩ በስልክዎ ላይ የይለፍ ቃል (PIN) ማረጋገጫ ይመጣልዎታል።'
                    : 'A payment authorization prompt will be sent to your phone to enter your PIN.'}
                </span>
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={onCancel}>
                  {lang === 'am' ? 'ተመለስ' : 'Cancel'}
                </button>
                <button type="submit" className="btn btn-gold" style={{ flex: 1.5 }} disabled={isBusy}>
                  <Smartphone size={16} />
                  <span>
                    {isBusy
                      ? lang === 'am'
                        ? 'በመላክ ላይ...'
                        : 'Sending Prompt...'
                      : lang === 'am'
                        ? 'ወደ ስልኬ የክፍያ ጥያቄ ላክ'
                        : 'Send Payment Prompt to Phone'}
                  </span>
                </button>
              </div>
            </form>
          ) : (
            <div className="form-grid">
              <div className="alert-success">
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                  <CheckCircle2 size={17} />
                  <strong>
                    {lang === 'am' ? 'የክፍያ ጥያቄ ተልኳል!' : 'Payment Request Initiated!'}
                  </strong>
                </div>
                <div style={{ fontSize: '0.82rem' }}>{initiated.message}</div>
                <div style={{ fontSize: '0.78rem', marginTop: 6, fontFamily: 'monospace' }}>
                  Ref: {initiated.txRef}
                </div>
              </div>

              {initiated.checkoutUrl && (
                <a
                  href={initiated.checkoutUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-outline"
                  style={{ width: '100%' }}
                >
                  <ExternalLink size={15} />
                  <span>{lang === 'am' ? 'በChapa ገጽ ክፍያውን ይጨርሱ' : 'Open Chapa Payment Page'}</span>
                </a>
              )}

              {/* Optional Screenshot Upload after payment */}
              <div className="field">
                <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <FileImage size={14} />
                  <span>
                    {lang === 'am'
                      ? 'የክፍያ ማረጋገጫ ስክሪንሾት / ሰነድ ያስገቡ (አማራጭ)'
                      : 'Upload Payment Screenshot / Receipt (Optional)'}
                  </span>
                </label>
                {!proofDataUrl ? (
                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8,
                      padding: '10px 14px',
                      borderRadius: 12,
                      border: '1.5px dashed var(--green-accent)',
                      background: 'var(--cream-50)',
                      color: 'var(--ink-700)',
                      cursor: 'pointer',
                      fontSize: '0.82rem',
                      fontWeight: 700,
                    }}
                  >
                    <Upload size={15} color="var(--green-accent)" />
                    <span>{lang === 'am' ? 'ስክሪንሾት / PDF ይምረጡ' : 'Choose Screenshot / PDF'}</span>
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
                      padding: '8px 12px',
                      borderRadius: 12,
                      background: 'var(--green-100)',
                    }}
                  >
                    <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--heading-accent)' }}>
                      {proofFileName}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setProofFileName('');
                        setProofDataUrl('');
                      }}
                      style={{ background: 'none', border: 'none', color: '#d32f2f', cursor: 'pointer' }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                )}
                {fileError && <div style={{ color: '#d32f2f', fontSize: '0.78rem' }}>{fileError}</div>}
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={onCancel}>
                  {lang === 'am' ? 'ተመለስ' : 'Cancel'}
                </button>
                <button
                  type="button"
                  className="btn btn-green"
                  style={{ flex: 1.5 }}
                  disabled={isBusy}
                  onClick={handleVerifyAndComplete}
                >
                  <ShieldCheck size={16} />
                  <span>
                    {isBusy
                      ? lang === 'am'
                        ? 'በማረጋገጥ ላይ...'
                        : 'Verifying...'
                      : lang === 'am'
                        ? 'ክፍያውን አረጋግጥና ደረሰኝ ውሰድ'
                        : 'Verify Payment & Get Receipt'}
                  </span>
                </button>
              </div>
            </div>
          )
        ) : (
          <form onSubmit={handleBankSubmit} className="form-grid">
            <div className="field">
              <label>
                {lang === 'am'
                  ? 'የባንክ ትራንዛክሽን ቁጥር (FT / Reference)'
                  : 'Bank Transfer Reference (FT / Receipt No.)'}
              </label>
              <input
                className="input"
                value={bankRef}
                onChange={(e) => setBankRef(e.target.value)}
                placeholder="FT26120900142"
                required
              />
            </div>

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
                    padding: '10px 14px',
                    borderRadius: 12,
                    border: '1.5px dashed var(--green-accent)',
                    background: 'var(--cream-50)',
                    color: 'var(--ink-700)',
                    cursor: 'pointer',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                  }}
                >
                  <Upload size={15} color="var(--green-accent)" />
                  <span>{lang === 'am' ? 'ስክሪንሾት / PDF ይምረጡ' : 'Choose Screenshot / PDF'}</span>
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
                    padding: '8px 12px',
                    borderRadius: 12,
                    background: 'var(--green-100)',
                  }}
                >
                  <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--heading-accent)' }}>
                    {proofFileName}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setProofFileName('');
                      setProofDataUrl('');
                    }}
                    style={{ background: 'none', border: 'none', color: '#d32f2f', cursor: 'pointer' }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              )}
              {fileError && <div style={{ color: '#d32f2f', fontSize: '0.78rem' }}>{fileError}</div>}
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={onCancel}>
                {lang === 'am' ? 'ተመለስ' : 'Cancel'}
              </button>
              <button type="submit" className="btn btn-gold" style={{ flex: 1.5 }} disabled={isBusy}>
                <ShieldCheck size={16} />
                <span>
                  {isBusy
                    ? lang === 'am'
                      ? 'በማረጋገጥ ላይ...'
                      : 'Confirming...'
                    : lang === 'am'
                      ? 'ክፍያውን አረጋግጥ'
                      : 'Confirm Bank Transfer'}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
