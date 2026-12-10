import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useMobileApp } from '../context/MobileAppContext';

export function MoreInfoScreen() {
  const { user, lang, tr, palette, logout } = useMobileApp();
  const [tab, setTab] = useState<'about' | 'contact'>('about');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: palette.bg }} contentContainerStyle={{ padding: 16, gap: 14 }}>
      <View style={[styles.tabs, { backgroundColor: palette.card, borderColor: palette.border }]}>
        <Pressable
          onPress={() => setTab('about')}
          style={[styles.tab, tab === 'about' && { backgroundColor: palette.greenBtn }]}
        >
          <Text style={{ color: tab === 'about' ? palette.greenBtnText : palette.text, fontWeight: '800' }}>
            {tr('navAbout')}
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setTab('contact')}
          style={[styles.tab, tab === 'contact' && { backgroundColor: palette.greenBtn }]}
        >
          <Text style={{ color: tab === 'contact' ? palette.greenBtnText : palette.text, fontWeight: '800' }}>
            {tr('navContact')}
          </Text>
        </Pressable>
      </View>

      {tab === 'about' ? (
        <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
          <Text style={{ fontSize: 18, fontWeight: '800', color: palette.heading, marginBottom: 8 }}>
            {lang === 'am' ? 'ስለ አለኝታ መድረክ' : 'About Alegnta Platform'}
          </Text>
          <Text style={{ fontSize: 14, color: palette.text, lineHeight: 22, marginBottom: 12 }}>
            {lang === 'am'
              ? 'አለኝታ የኢትዮጵያ ኦርቶዶክስ ተዋሕዶ ቤተ ክርስቲያን ምእመናን ከአጥቢያ ቤተ ክርስቲያናቸው ጋር በታማኝነትና በግልጽነት እንዲገናኙ የተገነባ ብሔራዊ ዲጂታል መድረክ ነው።'
              : 'Alegnta unites Ethiopian Orthodox Tewahedo Church faithful with their home parishes through transparent tithe stewardship, verified charity outreach, and Sunday School education.'}
          </Text>
          {user && (
            <View style={[styles.profileBox, { backgroundColor: palette.softSurface, borderColor: palette.border }]}>
              <Text style={{ color: palette.heading, fontWeight: '800', marginBottom: 4 }}>
                {user.fullName}
              </Text>
              <Text style={{ color: palette.textMuted, fontSize: 13 }}>{user.email}</Text>
              {user.parishName && (
                <Text style={{ color: palette.badgeGoldText, fontSize: 12.5, fontWeight: '700', marginTop: 4 }}>
                  {user.parishName}
                </Text>
              )}
              <Pressable onPress={logout} style={[styles.logoutBtn, { backgroundColor: palette.goldBtn }]}>
                <Text style={{ color: palette.goldBtnText, fontWeight: '800' }}>{tr('navSignOut')}</Text>
              </Pressable>
            </View>
          )}
        </View>
      ) : (
        <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
          <Text style={{ fontSize: 18, fontWeight: '800', color: palette.heading, marginBottom: 8 }}>
            {lang === 'am' ? 'ያግኙን — የድጋፍ ማዕከል' : 'Contact Support'}
          </Text>
          <Text style={{ color: palette.textMuted, fontSize: 13.5, marginBottom: 12 }}>
            Arat Kilo, EOTC Patriarchate Compound, Addis Ababa{'\n'}
            +251 11 123 4567 · support@alegnta.org
          </Text>
          {sent && (
            <View style={{ padding: 10, borderRadius: 10, backgroundColor: palette.badgeGreenBg, marginBottom: 10 }}>
              <Text style={{ color: palette.badgeGreenText, fontWeight: '700' }}>
                {lang === 'am' ? 'መልእክትዎ ተልኳል።' : 'Message sent!'}
              </Text>
            </View>
          )}
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: palette.inputBg,
                borderColor: palette.inputBorder,
                color: palette.inputText,
                minHeight: 90,
                textAlignVertical: 'top',
              },
            ]}
            multiline
            value={message}
            onChangeText={setMessage}
            placeholder={lang === 'am' ? 'መልእክትዎን እዚህ ይጻፉ...' : 'Write your message...'}
            placeholderTextColor={palette.placeholder}
          />
          <Pressable
            onPress={() => {
              if (message.trim()) {
                setSent(true);
                setMessage('');
              }
            }}
            style={[styles.logoutBtn, { backgroundColor: palette.greenBtn }]}
          >
            <Text style={{ color: palette.greenBtnText, fontWeight: '800' }}>
              {lang === 'am' ? 'መልእክት ላክ' : 'Send Message'}
            </Text>
          </Pressable>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', borderRadius: 999, padding: 4, borderWidth: 1 },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 999, alignItems: 'center' },
  card: { borderRadius: 18, padding: 16, borderWidth: 1 },
  profileBox: { borderRadius: 14, padding: 14, borderWidth: 1, marginTop: 8 },
  input: { borderWidth: 1.5, borderRadius: 12, padding: 12, fontSize: 14, marginBottom: 12 },
  logoutBtn: { borderRadius: 999, paddingVertical: 11, alignItems: 'center', marginTop: 10 },
});
