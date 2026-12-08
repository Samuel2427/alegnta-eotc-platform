import { CheckCircle2, Printer, X } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';

export interface ReceiptData {
  receiptCode: string;
  donorName: string;
  parishOrCampaign: string;
  typeLabel: string;
  amountEtb: number;
  paymentMethod: string;
  paymentReference?: string;
  ethiopianDate: string;
  notes?: string | null;
}

function DeterministicQr({ code }: { code: string }) {
  const size = 9;
  const cells: boolean[] = [];
  let hash = 2166136261;
  for (let i = 0; i < code.length; i++) {
    hash ^= code.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  for (let i = 0; i < size * size; i++) {
    hash ^= i * 31;
    hash = Math.imul(hash, 16777619);
    const row = Math.floor(i / size);
    const col = i % size;
    const isCorner =
      (row < 2 && col < 2) || (row < 2 && col >= size - 2) || (row >= size - 2 && col < 2);
    cells.push(isCorner || (hash & 1) === 1);
  }

  return (
    <svg width="88" height="88" viewBox={`0 0 ${size} ${size}`} aria-label={`QR ${code}`}>
      <rect width={size} height={size} fill="#ffffff" />
      {cells.map((filled, idx) =>
        filled ? (
          <rect
            key={idx}
            x={idx % size}
            y={Math.floor(idx / size)}
            width="0.92"
            height="0.92"
            fill="#0a4629"
          />
        ) : null,
      )}
    </svg>
  );
}

export function ReceiptModal({
  receipt,
  onClose,
}: {
  receipt: ReceiptData | null;
  onClose: () => void;
}) {
  const { lang } = useApp();
  if (!receipt) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--green-accent)', fontWeight: 800 }}>
            <CheckCircle2 size={22} />
            <span>
              {lang === 'am' ? 'የተረጋገጠ ዲጂታል ደረሰኝ' : 'Verified Digital Stewardship Receipt'}
            </span>
          </div>
          <button className="icon-circle-btn no-print" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div
          style={{
            border: '2px dashed #d49b27',
            borderRadius: 16,
            padding: 18,
            background: 'var(--cream-50)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
            <div>
              <div style={{ fontSize: '0.78rem', color: 'var(--ink-500)', fontWeight: 700 }}>
                {lang === 'am'
                  ? 'አለኝታ | የኢትዮጵያ ኦርቶዶክስ ተዋሕዶ ቤተ ክርስቲያን'
                  : 'Alegnta | Ethiopian Orthodox Tewahedo Church'}
              </div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--heading-accent)', marginTop: 2 }}>
                {receipt.amountEtb.toLocaleString()} ETB
              </div>
              <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--gold-text)', marginTop: 2 }}>
                {receipt.typeLabel}
              </div>
            </div>
            <div
              style={{
                padding: 6,
                background: '#fff',
                border: '1px solid var(--border-soft)',
                borderRadius: 10,
              }}
            >
              <DeterministicQr code={receipt.receiptCode} />
            </div>
          </div>

          <div style={{ marginTop: 14, display: 'grid', gap: 8, fontSize: '0.86rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--ink-500)' }}>{lang === 'am' ? 'የደረሰኝ ቁጥር' : 'Receipt Code'}</span>
              <strong style={{ fontFamily: 'monospace' }}>{receipt.receiptCode}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--ink-500)' }}>{lang === 'am' ? 'ሰጪ' : 'Contributor'}</span>
              <strong>{receipt.donorName}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--ink-500)' }}>{lang === 'am' ? 'አጥቢያ / መርሐ ግብር' : 'Parish / Campaign'}</span>
              <strong style={{ textAlign: 'right' }}>{receipt.parishOrCampaign}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--ink-500)' }}>{lang === 'am' ? 'የክፍያ መንገድ' : 'Payment Channel'}</span>
              <strong>{receipt.paymentMethod}</strong>
            </div>
            {receipt.paymentReference && (
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--ink-500)' }}>{lang === 'am' ? 'ማጣቀሻ ቁጥር' : 'Gateway Ref'}</span>
                <strong style={{ fontFamily: 'monospace' }}>{receipt.paymentReference}</strong>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--ink-500)' }}>{lang === 'am' ? 'ቀን (ዓ.ም.)' : 'Ethiopian Date'}</span>
              <strong>{receipt.ethiopianDate}</strong>
            </div>
            {receipt.notes && (
              <div style={{ paddingTop: 6, borderTop: '1px solid var(--border-soft)', color: 'var(--ink-700)' }}>
                {receipt.notes}
              </div>
            )}
          </div>
        </div>

        <div className="no-print" style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
          <button className="btn btn-outline btn-sm" onClick={() => window.print()}>
            <Printer size={15} />
            {lang === 'am' ? 'ደረሰኝ አትም' : 'Print Receipt'}
          </button>
          <button className="btn btn-green btn-sm" onClick={onClose}>
            {lang === 'am' ? 'ዝጋ' : 'Done'}
          </button>
        </div>
      </div>
    </div>
  );
}
