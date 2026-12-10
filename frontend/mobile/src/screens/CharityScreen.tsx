import { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { CharityCampaign, PaymentMethod } from '@eotc/shared';
import { ReceiptSheet, type MobileReceiptData } from '../components/ReceiptSheet';
import { useMobileApp } from '../context/MobileAppContext';
import { mobileApi } from '../lib/api';

export function CharityScreen() {
  const { user, lang, tr, palette } = useMobileApp();
  const [campaigns, setCampaigns] = useState<CharityCampaign[]>([]);
  const [selected, setSelected] = useState<CharityCampaign | null>(null);
  const [donorName, setDonorName] = useState(user?.fullName ?? '');
  const [amount, setAmount] = useState('1000');
  const [method, setMethod] = useState<PaymentMethod>('TELEBIRR');
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState<MobileReceiptData | null>(null);

  const load = () => {
    mobileApi.getCampaigns().then((r) => setCampaigns(r.campaigns)).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleDonate = async () => {
    if (!selected) return;
    setBusy(true);
    try {
      const res = await mobileApi.donateToCampaign(selected.id, {
        amountEtb: Number(amount),
        paymentMethod: method,
        donorName: donorName || undefined,
      });
      setSelected(null);
      load();
      setReceipt({
        receiptCode: res.donation.receiptCode,
        donorName: res.donation.donorName,
        parishOrCampaign: lang === 'am' ? selected.titleAm : selected.title,
        typeLabel: lang === 'am' ? 'የበጎ አድራጎት ድጋፍ' : 'Church Charity Support',
        amountEtb: res.donation.amountEtb,
        paymentMethod: res.donation.paymentMethod,
        ethiopianDate: res.donation.ethiopianDate,
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: palette.bg }} contentContainerStyle={{ padding: 16, gap: 14 }}>
      <View style={styles.banner}>
        <Text style={styles.bannerTitle}>
          {lang === 'am' ? 'የቤተ ክርስቲያን በጎ አድራጎት ድጋፍ' : 'Verified Church Charity Support'}
        </Text>
        <Text style={styles.bannerSub}>
          {lang === 'am'
            ? 'ለአብነት ተማሪዎች፣ ለአረጋውያን ካህናትና ለተቸገሩ ቤተሰቦች ቀጥታ ድጋፍ ያድርጉ'
            : 'Support Abinet scholars, retired clergy, and families in need'}
        </Text>
      </View>

      {campaigns.map((cam) => {
        const pct = Math.min(100, Math.round((cam.raisedAmountEtb / Math.max(1, cam.targetAmountEtb)) * 100));
        return (
          <View key={cam.id} style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
            <Text style={{ fontSize: 16, fontWeight: '800', color: palette.heading, marginBottom: 6 }}>
              {lang === 'am' ? cam.titleAm : cam.title}
            </Text>
            <Text style={{ fontSize: 13, color: palette.textMuted, lineHeight: 19, marginBottom: 10 }}>
              {lang === 'am' ? cam.descriptionAm : cam.description}
            </Text>

            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 }}>
              <Text style={{ color: palette.text, fontWeight: '800', fontSize: 13 }}>
                {cam.raisedAmountEtb.toLocaleString()} ETB
              </Text>
              <Text style={{ color: palette.textMuted, fontSize: 12 }}>
                {pct}% / {cam.targetAmountEtb.toLocaleString()} ETB
              </Text>
            </View>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${pct}%` }]} />
            </View>

            <Pressable
              onPress={() => setSelected(cam)}
              style={[styles.donateBtn, { backgroundColor: palette.greenBtn }]}
            >
              <Text style={{ color: palette.greenBtnText, fontWeight: '800', fontSize: 14 }}>
                {tr('donateNow')}
              </Text>
            </Pressable>
          </View>
        );
      })}

      <Modal visible={Boolean(selected)} transparent animationType="slide" onRequestClose={() => setSelected(null)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: palette.card, borderColor: palette.border }]}>
            <Text style={{ fontSize: 16, fontWeight: '800', color: palette.heading, marginBottom: 12 }}>
              {selected ? (lang === 'am' ? selected.titleAm : selected.title) : ''}
            </Text>
            <Text style={[styles.label, { color: palette.heading }]}>
              {lang === 'am' ? 'የለጋሽ ስም' : 'Donor Name'}
            </Text>
            <TextInput
              style={[
                styles.input,
                { backgroundColor: palette.inputBg, borderColor: palette.inputBorder, color: palette.inputText },
              ]}
              value={donorName}
              onChangeText={setDonorName}
            />
            <Text style={[styles.label, { color: palette.heading }]}>{tr('amountEtb')}</Text>
            <TextInput
              style={[
                styles.input,
                { backgroundColor: palette.inputBg, borderColor: palette.inputBorder, color: palette.inputText },
              ]}
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
            />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
              {(['TELEBIRR', 'CBE_BIRR', 'CHAPA'] as PaymentMethod[]).map((pm) => (
                <Pressable
                  key={pm}
                  onPress={() => setMethod(pm)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: method === pm ? palette.goldBtn : palette.softSurface,
                      borderColor: method === pm ? palette.goldBtn : palette.border,
                    },
                  ]}
                >
                  <Text style={{ color: method === pm ? palette.goldBtnText : palette.text, fontSize: 12, fontWeight: '700' }}>
                    {pm.replace('_', ' ')}
                  </Text>
                </Pressable>
              ))}
            </View>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Pressable
                onPress={() => setSelected(null)}
                style={[styles.modalBtn, { backgroundColor: palette.softSurface, borderWidth: 1, borderColor: palette.border }]}
              >
                <Text style={{ color: palette.text, fontWeight: '700' }}>
                  {lang === 'am' ? 'ተመለስ' : 'Cancel'}
                </Text>
              </Pressable>
              <Pressable
                onPress={handleDonate}
                disabled={busy}
                style={[styles.modalBtn, { backgroundColor: palette.goldBtn }]}
              >
                <Text style={{ color: palette.goldBtnText, fontWeight: '800' }}>
                  {busy ? '...' : tr('donateNow')}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <ReceiptSheet receipt={receipt} onClose={() => setReceipt(null)} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  banner: { backgroundColor: '#0E5B37', borderRadius: 18, padding: 18 },
  bannerTitle: { color: '#FFFFFF', fontSize: 20, fontWeight: '800', marginBottom: 4 },
  bannerSub: { color: 'rgba(255,255,255,0.88)', fontSize: 13 },
  card: { borderRadius: 18, padding: 16, borderWidth: 1 },
  track: { height: 9, borderRadius: 999, backgroundColor: '#E3DCC8', overflow: 'hidden', marginBottom: 14 },
  fill: { height: '100%', backgroundColor: '#D49B27', borderRadius: 999 },
  donateBtn: { borderRadius: 999, paddingVertical: 11, alignItems: 'center' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(6,20,12,0.72)', justifyContent: 'center', padding: 18 },
  modalCard: { borderRadius: 20, padding: 18, borderWidth: 1 },
  label: { fontSize: 13, fontWeight: '700', marginBottom: 5 },
  input: { borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15, marginBottom: 12 },
  chip: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7 },
  modalBtn: { flex: 1, borderRadius: 999, paddingVertical: 12, alignItems: 'center' },
});
