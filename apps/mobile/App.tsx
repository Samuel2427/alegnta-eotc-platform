import { StatusBar } from 'expo-status-bar';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { MobileAppProvider, useMobileApp, type MobileScreen } from './src/context/MobileAppContext';
import { AlegntaLogo } from './src/components/AlegntaLogo';
import { CharityScreen } from './src/screens/CharityScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { MoreInfoScreen } from './src/screens/MoreInfoScreen';
import { SundaySchoolScreen } from './src/screens/SundaySchoolScreen';
import { TitheScreen } from './src/screens/TitheScreen';

function MobileShell() {
  const { user, lang, setLang, theme, toggleTheme, palette, tr, screen, navigate } = useMobileApp();

  if (screen === 'login' || (!user && screen !== 'home')) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#08331D' }}>
        <StatusBar style="light" />
        <LoginScreen />
      </SafeAreaView>
    );
  }

  const tabs: Array<{ id: MobileScreen; label: string }> = [
    { id: 'home', label: tr('navHome') },
    { id: 'tithe', label: lang === 'am' ? 'አሥራት' : 'Tithe' },
    { id: 'charity', label: lang === 'am' ? 'በጎ አድራጎት' : 'Charity' },
    { id: 'sundaySchool', label: lang === 'am' ? 'ትምህርት' : 'School' },
    { id: 'more', label: lang === 'am' ? 'ተጨማሪ' : 'More' },
  ];

  const renderScreen = () => {
    switch (screen) {
      case 'home':
        return <HomeScreen />;
      case 'tithe':
        return <TitheScreen />;
      case 'charity':
        return <CharityScreen />;
      case 'sundaySchool':
        return <SundaySchoolScreen />;
      case 'more':
        return <MoreInfoScreen />;
      default:
        return <HomeScreen />;
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: palette.bg }}>
      <StatusBar style={theme === 'night' ? 'light' : 'dark'} />

      {/* Top App Bar */}
      <View style={[styles.header, { backgroundColor: palette.card, borderBottomColor: palette.border }]}>
        <Pressable
          onPress={() => navigate('home')}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1, minWidth: 0 }}
        >
          <AlegntaLogo size={34} variant={theme === 'night' ? 'dark' : 'light'} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text numberOfLines={1} style={{ fontSize: 18, fontWeight: '800', color: palette.heading }}>
              {tr('brandName')}
            </Text>
            <Text numberOfLines={1} style={{ fontSize: 11, color: palette.textMuted }}>
              {tr('brandTagline')}
            </Text>
          </View>
        </Pressable>

        <View style={styles.headerActions}>
          <Pressable
            onPress={() => setLang(lang === 'am' ? 'en' : 'am')}
            style={[styles.pillBtn, { backgroundColor: palette.softSurface, borderColor: palette.border }]}
          >
            <Text style={{ color: palette.text, fontSize: 12, fontWeight: '700' }}>
              {lang === 'am' ? 'EN' : 'አማ'}
            </Text>
          </Pressable>

          <Pressable
            onPress={toggleTheme}
            style={[styles.pillBtn, { backgroundColor: palette.softSurface, borderColor: palette.border }]}
          >
            <Text style={{ fontSize: 13 }}>{theme === 'day' ? '🌙' : '☀️'}</Text>
          </Pressable>

          {!user && (
            <Pressable
              onPress={() => navigate('login')}
              style={[styles.signInBtn, { backgroundColor: palette.goldBtn }]}
            >
              <Text style={{ color: palette.goldBtnText, fontSize: 12, fontWeight: '800' }}>
                {tr('navSignIn')}
              </Text>
            </Pressable>
          )}
        </View>
      </View>

      {/* Active Screen */}
      <View style={{ flex: 1 }}>{renderScreen()}</View>

      {/* Bottom Tab Bar */}
      <View style={[styles.tabBar, { backgroundColor: palette.card, borderTopColor: palette.border }]}>
        {tabs.map((tab) => {
          const active = screen === tab.id;
          return (
            <Pressable
              key={tab.id}
              onPress={() => navigate(tab.id)}
              style={[
                styles.tabItem,
                active && { backgroundColor: palette.badgeGreenBg },
              ]}
            >
              <Text
                style={{
                  color: active ? palette.badgeGreenText : palette.textMuted,
                  fontSize: 12,
                  fontWeight: active ? '800' : '600',
                }}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <MobileAppProvider>
        <MobileShell />
      </MobileAppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pillBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  signInBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingHorizontal: 6,
    paddingVertical: 6,
    gap: 4,
  },
  tabItem: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 12,
    alignItems: 'center',
  },
});
