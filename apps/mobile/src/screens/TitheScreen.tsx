import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { Contribution, ContributionType, Parish, PaymentMethod } from '@eotc/shared';
import { ReceiptSheet, type MobileReceiptData } from '../components/ReceiptSheet';
import { useMobileApp } from '../context/MobileAppContext';
import { mobileApi } from '../lib/api';

const PRESETS = [200, 500, 1000, 1500, 2500];

export function TitheScreen() {
  const { user, lang, tr, palette } = useMobileApp();
  const [parishes, setParishes] = useState<Parish[]>([]);
  const [contributions, setContributions] = useState<Contribution[]>([]);
  const [parishId, setParishId] = useState(user?.parishId || 'par-trinity');
  const [type, setType] = useState<ContributionType>('TITHE');
  const [amount, setAmount] = useState('1500');
  const [method, setMethod] = useState<PaymentMethod>('TELEBIRR');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<MobileReceiptData | null>(null);

  useEffect(() => {
    mobileApi.getParishes().then((r) => setParishes(r.parishes)).catch(() => {});
    mobileApi.getMyContributions().then((r) => setContributions(r.contributions)).catch(() => {});
  }, []);

  const typeLabelMap: Record<ContributionType, string> = {
    TITHE: tr('titheLabel'),
    OFFERING: tr('offeringLabel'),
    VOW: tr('vowLabel'),
    BUILDING: tr('buildingLabel'),
  };

  const handlePay = async () => {
    setError('');
    setBusy(true);
    try {
      const res = await mobileApi.createContribution({
        parishId,
        type,
        amountEtb: Number(amount),
        paymentMethod: method,
        payerPhone: phone || undefined,
      });
      const c = res.contribution;
      setContributions((prev) => [c, ...prev]);
      setReceipt({
        receiptCode: c.receiptCode,
        donorName: c.donorName,
        parishOrCampaign: lang === 'am' ? c.parishNameAm || c.parishName || '' : c.parishName || '',
        typeLabel: typeLabelMap[c.type],
        amountEtb: c.amountEtb,
        paymentMethod: c.paymentMethod,
        paymentReference: c.paymentReference,
        ethiopianDate: c.ethiopianDate,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: palette.bg }} contentContainerStyle={{ padding: 16, gap: 16 }}>
      <View style={styles.banner}>
        <Text style={styles.bannerTitle}>
          {lang === 'am' ? 'አሥራት (10%)፣ መባዕ እና ስለት' : 'Tithe (Asrat), Offerings & Vows'}
        </Text>
        <Text style={styles.bannerSub}>
          {lang === 'am'
            ? 'በቴሌብር፣ ሲቢኢ ብር እና ቻፓ ወደ አጥቢያዎ ይስጡ'
            : 'Give directly to your parish with instant QR receipts'}
        </Text>
      </View>

      <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
        <Text style={[styles.sectionTitle, { color: palette.heading }]}>
          {lang === 'am' ? 'አዲስ ስጦታ ያድርጉ' : 'Make a Contribution'}
        </Text>

        {error ? <Text style={{ color: '#D32F2F', fontWeight: '700', marginBottom: 8 }}>{error}</Text> : null}

        <Text style={[styles.label, { color: palette.heading }]}>{tr('selectParish')}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
          {parishes.map((p) => {
            const active = p.id === parishId;
            return (
              <Pressable
                key={p.id}
                onPress={() => setParishId(p.id)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? palette.greenBtn : palette.softSurface,
                    borderColor: active ? palette.greenBtn : palette.border,
                  },
                ]}
              >
                <Text style={{ color: active ? palette.greenBtnText : palette.text, fontSize: 12, fontWeight: '700' }}>
                  {lang === 'am' ? p.nameAm : p.name}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <Text style={[styles.label, { color: palette.heading }]}>
          {lang === 'am' ? 'የስጦታ ዓይነት' : 'Contribution Type'}
        </Text>
        <View style={styles.rowWrap}>
          {(['TITHE', 'OFFERING', 'VOW', 'BUILDING'] as ContributionType[]).map((ct) => {
            const active = ct === type;
            return (
              <Pressable
                key={ct}
                onPress={() => setType(ct)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? palette.goldBtn : palette.softSurface,
                    borderColor: active ? palette.goldBtn : palette.border,
                  },
                ]}
              >
                <Text style={{ color: active ? palette.goldBtnText : palette.text, fontSize: 12, fontWeight: '700' }}>
                  {typeLabelMap[ct]}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.label, { color: palette.heading }]}>{tr('amountEtb')}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }}>
          {PRESETS.map((v) => (
            <Pressable
              key={v}
              onPress={() => setAmount(String(v))}
              style={[
                styles.chip,
                {
                  backgroundColor: Number(amount) === v ? palette.greenBtn : palette.softSurface,
                  borderColor: Number(amount) === v ? palette.greenBtn : palette.border,
                },
              ]}
            >
              <Text
                style={{
                  color: Number(amount) === v ? palette.greenBtnText : palette.text,
                  fontSize: 12,
                  fontWeight: '700',
                }}
              >
                {v} ETB
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <TextInput
          style={[
            styles.input,
            { backgroundColor: palette.inputBg, borderColor: palette.inputBorder, color: palette.inputText },
          ]}
          value={amount}
          onChangeText={setAmount}
          keyboardType="numeric"
        />

        <Text style={[styles.label, { color: palette.heading }]}>{tr('paymentChannel')}</Text>
        <View style={styles.rowWrap}>
          {(['TELEBIRR', 'CBE_BIRR', 'CHAPA', 'BANK_TRANSFER'] as PaymentMethod[]).map((pm) => {
            const active = pm === method;
            return (
              <Pressable
                key={pm}
                onPress={() => setMethod(pm)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? palette.greenBtn : palette.softSurface,
                    borderColor: active ? palette.greenBtn : palette.border,
                  },
                ]}
              >
                <Text style={{ color: active ? palette.greenBtnText : palette.text, fontSize: 12, fontWeight: '700' }}>
                  {pm.replace('_', ' ')}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <TextInput
          style={[
            styles.input,
            { backgroundColor: palette.inputBg, borderColor: palette.inputBorder, color: palette.inputText },
          ]}
          value={phone}
          onChangeText={setPhone}
          placeholder={lang === 'am' ? 'ስልክ ቁጥር (አማራጭ)' : 'Wallet phone (optional)'}
          placeholderTextColor={palette.placeholder}
          keyboardType="phone-pad"
        />

        <Pressable
          onPress={handlePay}
          disabled={busy}
          style={[styles.payBtn, { backgroundColor: palette.goldBtn, opacity: busy ? 0.65 : 1 }]}
        >
          <Text style={{ color: palette.goldBtnText, fontWeight: '800', fontSize: 15 }}>
            {busy ? '...' : `${tr('confirmPayment')} (${Number(amount || 0).toLocaleString()} ETB)`}
          </Text>
        </Pressable>
      </View>

      {/* Personal Giving History */}
      <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
        <Text style={[styles.sectionTitle, { color: palette.heading }]}>
          {lang === 'am' ? 'የእኔ ደረሰኞች' : 'My Giving Receipts'}
        </Text>
        {contributions.map((c) => (
          <Pressable
            key={c.id}
            onPress={() =>
              setReceipt({
                receiptCode: c.receiptCode,
                donorName: c.donorName,
                parishOrCampaign: lang === 'am' ? c.parishNameAm || c.parishName || '' : c.parishName || '',
                typeLabel: typeLabelMap[c.type],
                amountEtb: c.amountEtb,
                paymentMethod: c.paymentMethod,
                paymentReference: c.paymentReference,
                ethiopianDate: c.ethiopianDate,
              })
            }
            style={[styles.historyRow, { borderBottomColor: palette.border }]}
          >
            <View style={{ flex: 1 }}>
              <Text style={{ color: palette.heading, fontWeight: '700', fontSize: 14 }}>
                {typeLabelMap[c.type]} · {c.amountEtb.toLocaleString()} ETB
              </Text>
              <Text style={{ color: palette.textMuted, fontSize: 12 }}>
                {lang === 'am' ? c.parishNameAm || c.parishName : c.parishName} · {c.ethiopianDate}
              </Text>
            </View>
            <View style={[styles.qrTag, { backgroundColor: palette.badgeGreenBg }]}>
              <Text style={{ color: palette.badgeGreenText, fontSize: 11, fontWeight: '800' }}>
                QR
              </Text>
            </View>
          </Pressable>
        ))}
      </View>

      <ReceiptSheet receipt={receipt} onClose={() => setReceipt(null)} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: '#0E5B37',
    borderRadius: 18,
    padding: 18,
  },
  bannerTitle: { color: '#FFFFFF', fontSize: 20, fontWeight: '800', marginBottom: 4 },
  bannerSub: { color: 'rgba(255,255,255,0.88)', fontSize: 13 },
  card: { borderRadius: 18, padding: 16, borderWidth: 1 },
  sectionTitle: { fontSize: 17, fontWeight: '800', marginBottom: 12 },
  label: { fontSize: 13, fontWeight: '700', marginBottom: 6 },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  chip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
    marginRight: 6,
  },
  input: {
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    marginBottom: 12,
  },
  payBtn: {
    borderRadius: 999,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 4,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
    borderBottomWidth: 1,
    gap: 10,
  },
  qrTag: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
});
