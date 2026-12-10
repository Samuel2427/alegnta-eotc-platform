import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { useMobileApp } from '../context/MobileAppContext';
import { resolveApiBaseUrl } from '../lib/api';

export interface MobileReceiptData {
  receiptCode: string;
  donorName: string;
  parishOrCampaign: string;
  typeLabel: string;
  amountEtb: number;
  paymentMethod: string;
  paymentReference?: string;
  ethiopianDate: string;
}

export function ReceiptSheet({
  receipt,
  onClose,
}: {
  receipt: MobileReceiptData | null;
  onClose: () => void;
}) {
  const { lang, palette } = useMobileApp();
  if (!receipt) return null;

  const verifyUrl = `${resolveApiBaseUrl().replace(/\/api$/, '')}/?verify=${encodeURIComponent(
    receipt.receiptCode,
  )}`;

  return (
    <Modal visible={Boolean(receipt)} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.sheet, { backgroundColor: palette.card, borderColor: palette.border }]}>
          <Text style={[styles.header, { color: palette.badgeGreenText }]}>
            {lang === 'am' ? '✓ የተረጋገጠ ዲጂታል ደረሰኝ' : '✓ Verified Digital Receipt'}
          </Text>

          <View style={[styles.box, { backgroundColor: palette.softSurface, borderColor: '#D49B27' }]}>
            <View style={styles.topRow}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 12, color: palette.textMuted, fontWeight: '700' }}>
                  {lang === 'am' ? 'አለኝታ | EOTC' : 'Alegnta | EOTC'}
                </Text>
                <Text style={{ fontSize: 22, fontWeight: '800', color: palette.heading, marginTop: 2 }}>
                  {receipt.amountEtb.toLocaleString()} ETB
                </Text>
                <Text style={{ fontSize: 13, fontWeight: '700', color: palette.badgeGoldText, marginTop: 2 }}>
                  {receipt.typeLabel}
                </Text>
              </View>
              <View style={styles.qrBox}>
                <QRCode value={verifyUrl} size={86} color="#0A4629" backgroundColor="#FFFFFF" />
              </View>
            </View>

            <View style={styles.rows}>
              <Row label={lang === 'am' ? 'የደረሰኝ ቁጥር' : 'Receipt Code'} value={receipt.receiptCode} palette={palette} />
              <Row label={lang === 'am' ? 'ሰጪ' : 'Contributor'} value={receipt.donorName} palette={palette} />
              <Row label={lang === 'am' ? 'አጥቢያ / መርሐ ግብር' : 'Parish / Campaign'} value={receipt.parishOrCampaign} palette={palette} />
              <Row label={lang === 'am' ? 'የክፍያ መንገድ' : 'Channel'} value={receipt.paymentMethod} palette={palette} />
              <Row label={lang === 'am' ? 'ቀን (ዓ.ም.)' : 'Ethiopian Date'} value={receipt.ethiopianDate} palette={palette} />
            </View>
          </View>

          <Pressable
            onPress={onClose}
            style={[styles.closeBtn, { backgroundColor: palette.greenBtn }]}
          >
            <Text style={{ color: palette.greenBtnText, fontWeight: '800', fontSize: 15 }}>
              {lang === 'am' ? 'ዝጋ' : 'Done'}
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

function Row({ label, value, palette }: { label: string; value: string; palette: { textMuted: string; text: string } }) {
  return (
    <View style={styles.row}>
      <Text style={{ color: palette.textMuted, fontSize: 13 }}>{label}</Text>
      <Text style={{ color: palette.text, fontSize: 13, fontWeight: '700', maxWidth: '60%', textAlign: 'right' }}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(6, 20, 12, 0.72)',
    justifyContent: 'center',
    padding: 18,
  },
  sheet: {
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
  },
  header: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 12,
  },
  box: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: 16,
    padding: 14,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  qrBox: {
    backgroundColor: '#FFFFFF',
    padding: 6,
    borderRadius: 10,
  },
  rows: {
    marginTop: 14,
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  closeBtn: {
    marginTop: 16,
    paddingVertical: 13,
    borderRadius: 999,
    alignItems: 'center',
  },
});
