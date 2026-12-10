import { useEffect, useState } from 'react';
import {
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { Diocese, Parish } from '@eotc/shared';
import { useMobileApp } from '../context/MobileAppContext';
import { mobileApi } from '../lib/api';

export function LoginScreen() {
  const { lang, palette, theme, intendedScreen, loginSuccess, navigate } = useMobileApp();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [dioceses, setDioceses] = useState<Diocese[]>([]);
  const [parishes, setParishes] = useState<Parish[]>([]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [dioceseId, setDioceseId] = useState('dio-addis');
  const [parishId, setParishId] = useState('par-trinity');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    mobileApi.getDioceses().then((r) => setDioceses(r.dioceses)).catch(() => {});
    mobileApi.getParishes().then((r) => setParishes(r.parishes)).catch(() => {});
  }, []);

  const filteredParishes = parishes.filter((p) => !dioceseId || p.dioceseId === dioceseId);

  const handleDioceseSelect = (nextId: string) => {
    setDioceseId(nextId);
    const match = parishes.find((p) => p.dioceseId === nextId);
    if (match) setParishId(match.id);
  };

  const handleSubmit = async () => {
    setError('');
    setBusy(true);
    try {
      if (mode === 'login') {
        const res = await mobileApi.login(email.trim(), password);
        await loginSuccess(res.token, res.user);
      } else {
        const res = await mobileApi.register({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
          parishId,
          preferredLanguage: lang,
        });
        await loginSuccess(res.token, res.user);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ImageBackground
      source={require('../../assets/images/login-bg.jpg')}
      style={styles.bg}
      resizeMode="cover"
    >
      <View
        style={[
          styles.overlay,
          {
            backgroundColor:
              theme === 'night' ? 'rgba(4, 18, 11, 0.72)' : 'rgba(9, 48, 28, 0.56)',
          },
        ]}
      />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Pressable onPress={() => navigate('home')} style={styles.backPill}>
            <Text style={{ color: '#FCE29C', fontWeight: '700', fontSize: 13 }}>
              ← {lang === 'am' ? 'ወደ መነሻ ተመለስ' : 'Back to Home'}
            </Text>
          </Pressable>

          <Text style={styles.heroTitle}>
            {lang === 'am' ? 'መንፈሳዊ አገልግሎት\nበዲጂታል መንገድ' : 'Spiritual Service\nThe Digital Way'}
          </Text>

          <View
            style={[
              styles.card,
              { backgroundColor: palette.card, borderColor: 'rgba(229, 179, 66, 0.45)' },
            ]}
          >
            <Text style={[styles.cardTitle, { color: palette.heading }]}>
              {mode === 'login'
                ? lang === 'am'
                  ? 'እንኳን ደህና መጡ!'
                  : 'Welcome Back!'
                : lang === 'am'
                  ? 'አዲስ አባል ይመዝገቡ'
                  : 'Create Member Account'}
            </Text>

            {intendedScreen && (
              <View
                style={[
                  styles.notice,
                  { backgroundColor: palette.badgeGreenBg, borderColor: palette.greenBtn },
                ]}
              >
                <Text style={{ color: palette.heading, fontSize: 12.5, fontWeight: '700', textAlign: 'center' }}>
                  {lang === 'am'
                    ? 'ይህንን አገልግሎት ለመጠቀም እባክዎ መጀመሪያ ይግቡ ወይም ይመዝገቡ።'
                    : 'Please sign in or register first to access this service.'}
                </Text>
              </View>
            )}

            <View style={[styles.tabs, { backgroundColor: palette.softSurface }]}>
              <Pressable
                style={[
                  styles.tab,
                  mode === 'login' && { backgroundColor: palette.greenBtn },
                ]}
                onPress={() => {
                  setError('');
                  setMode('login');
                }}
              >
                <Text
                  style={{
                    color: mode === 'login' ? palette.greenBtnText : palette.textMuted,
                    fontWeight: '700',
                    fontSize: 13,
                  }}
                >
                  {lang === 'am' ? 'መለያ ይግቡ (Sign In)' : 'Sign In'}
                </Text>
              </Pressable>
              <Pressable
                style={[
                  styles.tab,
                  mode === 'register' && { backgroundColor: palette.greenBtn },
                ]}
                onPress={() => {
                  setError('');
                  setMode('register');
                }}
              >
                <Text
                  style={{
                    color: mode === 'register' ? palette.greenBtnText : palette.textMuted,
                    fontWeight: '700',
                    fontSize: 13,
                  }}
                >
                  {lang === 'am' ? 'አዲስ መዝገብ' : 'Register'}
                </Text>
              </Pressable>
            </View>

            {error ? (
              <View style={styles.errorBox}>
                <Text style={{ color: '#D32F2F', fontWeight: '700', fontSize: 13 }}>{error}</Text>
              </View>
            ) : null}

            {mode === 'register' && (
              <>
                <Text style={[styles.label, { color: palette.heading }]}>
                  {lang === 'am' ? 'ሙሉ ስም' : 'Full Name'}
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: palette.inputBg,
                      borderColor: palette.inputBorder,
                      color: palette.inputText,
                    },
                  ]}
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder="Abebe Kebede"
                  placeholderTextColor={palette.placeholder}
                />

                <Text style={[styles.label, { color: palette.heading }]}>
                  {lang === 'am' ? 'ስልክ ቁጥር' : 'Phone Number'}
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: palette.inputBg,
                      borderColor: palette.inputBorder,
                      color: palette.inputText,
                    },
                  ]}
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                  placeholder="+2519..."
                  placeholderTextColor={palette.placeholder}
                />

                <Text style={[styles.label, { color: palette.heading }]}>
                  {lang === 'am' ? 'ሀገረ ስብከት' : 'Diocese'}
                </Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
                  {dioceses.map((d) => {
                    const selected = d.id === dioceseId;
                    return (
                      <Pressable
                        key={d.id}
                        onPress={() => handleDioceseSelect(d.id)}
                        style={[
                          styles.chip,
                          {
                            backgroundColor: selected ? palette.goldBtn : palette.softSurface,
                            borderColor: selected ? palette.goldBtn : palette.border,
                          },
                        ]}
                      >
                        <Text
                          style={{
                            color: selected ? palette.goldBtnText : palette.text,
                            fontSize: 12,
                            fontWeight: '700',
                          }}
                        >
                          {lang === 'am' ? d.nameAm : d.name}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>

                <Text style={[styles.label, { color: palette.heading }]}>
                  {lang === 'am' ? 'አጥቢያ ቤተ ክርስቲያን' : 'Home Parish'}
                </Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
                  {filteredParishes.map((p) => {
                    const selected = p.id === parishId;
                    return (
                      <Pressable
                        key={p.id}
                        onPress={() => setParishId(p.id)}
                        style={[
                          styles.chip,
                          {
                            backgroundColor: selected ? palette.greenBtn : palette.softSurface,
                            borderColor: selected ? palette.greenBtn : palette.border,
                          },
                        ]}
                      >
                        <Text
                          style={{
                            color: selected ? palette.greenBtnText : palette.text,
                            fontSize: 12,
                            fontWeight: '700',
                          }}
                        >
                          {lang === 'am' ? p.nameAm : p.name}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </>
            )}

            <Text style={[styles.label, { color: palette.heading }]}>
              {lang === 'am' ? 'ኢሜይል' : 'Email'}
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: palette.inputBg,
                  borderColor: palette.inputBorder,
                  color: palette.inputText,
                },
              ]}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              placeholder={lang === 'am' ? 'ኢሜይልዎን ያስገቡ' : 'Enter your email'}
              placeholderTextColor={palette.placeholder}
            />

            <Text style={[styles.label, { color: palette.heading }]}>
              {lang === 'am' ? 'የይለፍ ቃል' : 'Password'}
            </Text>
            <View
              style={[
                styles.passWrap,
                { backgroundColor: palette.inputBg, borderColor: palette.inputBorder },
              ]}
            >
              <TextInput
                style={{ flex: 1, color: palette.inputText, paddingVertical: 11, fontSize: 15 }}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPass}
                placeholder={lang === 'am' ? 'የይለፍ ቃል ያስገቡ' : 'Enter your password'}
                placeholderTextColor={palette.placeholder}
              />
              <Pressable onPress={() => setShowPass((v) => !v)} style={{ paddingHorizontal: 8 }}>
                <Text style={{ color: palette.heading, fontWeight: '700', fontSize: 12 }}>
                  {showPass ? (lang === 'am' ? 'ደብቅ' : 'Hide') : lang === 'am' ? 'አሳይ' : 'Show'}
                </Text>
              </Pressable>
            </View>

            <Pressable
              onPress={handleSubmit}
              disabled={busy}
              style={[styles.submitBtn, { backgroundColor: palette.greenBtn, opacity: busy ? 0.65 : 1 }]}
            >
              <Text style={{ color: palette.greenBtnText, fontWeight: '800', fontSize: 15 }}>
                {busy
                  ? lang === 'am'
                    ? 'በመግባት ላይ...'
                    : 'Please wait...'
                  : mode === 'login'
                    ? lang === 'am'
                      ? 'ይግቡ →'
                      : 'Sign In →'
                    : lang === 'am'
                      ? 'ተመዝገብ →'
                      : 'Register →'}
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  overlay: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  scroll: { padding: 18, paddingTop: 28, paddingBottom: 40 },
  backPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(9, 54, 31, 0.72)',
    marginBottom: 14,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '800',
    lineHeight: 34,
    marginBottom: 18,
  },
  card: {
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 12,
  },
  notice: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
  },
  tabs: {
    flexDirection: 'row',
    borderRadius: 999,
    padding: 4,
    marginBottom: 14,
  },
  tab: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 999,
    alignItems: 'center',
  },
  errorBox: {
    backgroundColor: '#FDECEC',
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 5,
  },
  input: {
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 15,
    marginBottom: 12,
  },
  passWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 12,
    paddingLeft: 12,
    paddingRight: 6,
    marginBottom: 16,
  },
  chip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
    marginRight: 8,
  },
  submitBtn: {
    borderRadius: 999,
    paddingVertical: 13,
    alignItems: 'center',
  },
});
