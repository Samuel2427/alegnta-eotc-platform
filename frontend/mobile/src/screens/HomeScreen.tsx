import { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { formatEthiopianDate, type Announcement } from '@eotc/shared';
import { useMobileApp } from '../context/MobileAppContext';
import { mobileApi } from '../lib/api';

const SLIDES = [
  {
    image: require('../../assets/images/cathedral-hero.jpg'),
    captionAm: 'መንበረ ጸባዖት ቅድስት ሥላሴ ካቴድራል',
    captionEn: 'Holy Trinity Cathedral · Addis Ababa',
  },
  {
    image: require('../../assets/images/hero-lalibela.jpg'),
    captionAm: 'ቅዱስ ላሊበላ ቤተ ጊዮርጊስ',
    captionEn: 'Bete Giyorgis · Lalibela',
  },
  {
    image: require('../../assets/images/login-bg.jpg'),
    captionAm: 'መንፈሳዊ አገልግሎትና ታማኝ አስተዳደር',
    captionEn: 'Sacred Stewardship & Heritage',
  },
  {
    image: require('../../assets/images/sunday-school.jpg'),
    captionAm: 'የሰንበት ትምህርት ቤት ወጣቶች',
    captionEn: 'Senbet Timhirt Bet Youth',
  },
];

export function HomeScreen() {
  const { lang, tr, palette, navigate } = useMobileApp();
  const [slideIdx, setSlideIdx] = useState(0);
  const [newsIdx, setNewsIdx] = useState(0);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  useEffect(() => {
    mobileApi.getAnnouncements().then((r) => setAnnouncements(r.announcements)).catch(() => {});
  }, []);

  useEffect(() => {
    const id = setInterval(() => setSlideIdx((prev) => (prev + 1) % SLIDES.length), 5000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (announcements.length <= 1) return;
    const id = setInterval(() => setNewsIdx((prev) => (prev + 1) % announcements.length), 4500);
    return () => clearInterval(id);
  }, [announcements.length]);

  const currentSlide = SLIDES[slideIdx];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: palette.bg }} contentContainerStyle={{ paddingBottom: 28 }}>
      {/* Hero Slideshow */}
      <View style={styles.heroWrap}>
        <Image source={currentSlide.image} style={styles.heroImg} resizeMode="cover" />
        <View style={styles.heroOverlay} />
        <View style={styles.heroBody}>
          <View style={styles.dateBadge}>
            <Text style={{ color: '#FCE29C', fontSize: 12, fontWeight: '700' }}>
              {formatEthiopianDate(new Date(), lang)}
            </Text>
          </View>
          <Text style={styles.heroTitle}>{tr('heroHeadline')}</Text>
          <Text style={styles.heroSub}>{tr('heroSubhead')}</Text>
          <Text style={styles.heroCaption}>
            {lang === 'am' ? currentSlide.captionAm : currentSlide.captionEn}
          </Text>

          <View style={styles.heroActions}>
            <Pressable
              onPress={() => navigate('tithe')}
              style={[styles.heroBtn, { backgroundColor: palette.goldBtn }]}
            >
              <Text style={{ color: palette.goldBtnText, fontWeight: '800', fontSize: 13 }}>
                {tr('heroPrimaryBtn')} →
              </Text>
            </Pressable>
            <Pressable
              onPress={() => navigate('charity')}
              style={[styles.heroBtn, { backgroundColor: palette.greenBtn }]}
            >
              <Text style={{ color: palette.greenBtnText, fontWeight: '800', fontSize: 13 }}>
                {tr('cardCharityTitle')} →
              </Text>
            </Pressable>
          </View>

          <View style={styles.dotsRow}>
            {SLIDES.map((_, idx) => (
              <Pressable
                key={idx}
                onPress={() => setSlideIdx(idx)}
                style={[
                  styles.dot,
                  {
                    width: idx === slideIdx ? 20 : 8,
                    backgroundColor: idx === slideIdx ? '#E5B342' : 'rgba(255,255,255,0.45)',
                  },
                ]}
              />
            ))}
          </View>
        </View>
      </View>

      <View style={styles.contentPad}>
        {/* 3 Core Pillar Cards */}
        {[
          {
            title: tr('cardTitheTitle'),
            desc: tr('cardTitheDesc'),
            img: require('../../assets/images/golden-cross.jpg'),
            target: 'tithe' as const,
          },
          {
            title: tr('cardCharityTitle'),
            desc: tr('cardCharityDesc'),
            img: require('../../assets/images/charity-aid.jpg'),
            target: 'charity' as const,
          },
          {
            title: tr('cardSundayTitle'),
            desc: tr('cardSundayDesc'),
            img: require('../../assets/images/sunday-school.jpg'),
            target: 'sundaySchool' as const,
          },
        ].map((card) => (
          <Pressable
            key={card.target}
            onPress={() => navigate(card.target)}
            style={[styles.pillarCard, { backgroundColor: palette.card, borderColor: palette.border }]}
          >
            <Image source={card.img} style={styles.pillarImg} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 16, fontWeight: '800', color: palette.heading, marginBottom: 4 }}>
                {card.title}
              </Text>
              <Text style={{ fontSize: 12.5, color: palette.textMuted, lineHeight: 18, marginBottom: 8 }}>
                {card.desc}
              </Text>
              <View style={[styles.learnPill, { backgroundColor: palette.greenBtn }]}>
                <Text style={{ color: palette.greenBtnText, fontSize: 12, fontWeight: '700' }}>
                  {tr('learnMore')} →
                </Text>
              </View>
            </View>
          </Pressable>
        ))}

        {/* Auto-Sliding News & Announcements */}
        <View style={[styles.newsPanel, { backgroundColor: palette.card, borderColor: palette.border }]}>
          <View style={styles.newsHeader}>
            <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 15 }}>{tr('newsTitle')}</Text>
          </View>
          {announcements.length > 0 && (() => {
            const activeNews = announcements[newsIdx % announcements.length];
            return (
              <View style={{ padding: 14, gap: 10 }}>
                <View style={{ paddingVertical: 4 }}>
                  <Text style={{ fontSize: 14, fontWeight: '800', color: palette.heading, marginBottom: 4 }}>
                    {lang === 'am' ? activeNews.titleAm : activeNews.title}
                  </Text>
                  <Text style={{ fontSize: 12, color: palette.textMuted }}>{activeNews.ethiopianDate}</Text>
                </View>
                {announcements.length > 1 && (
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Pressable
                      onPress={() =>
                        setNewsIdx((prev) => (prev - 1 + announcements.length) % announcements.length)
                      }
                      style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, backgroundColor: palette.softSurface }}
                    >
                      <Text style={{ color: palette.heading, fontWeight: '800' }}>‹</Text>
                    </Pressable>
                    <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
                      {announcements.map((a, idx) => (
                        <Pressable
                          key={a.id}
                          onPress={() => setNewsIdx(idx)}
                          style={{
                            width: idx === newsIdx % announcements.length ? 18 : 7,
                            height: 7,
                            borderRadius: 999,
                            backgroundColor: idx === newsIdx % announcements.length ? '#D49B27' : palette.border,
                          }}
                        />
                      ))}
                    </View>
                    <Pressable
                      onPress={() => setNewsIdx((prev) => (prev + 1) % announcements.length)}
                      style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, backgroundColor: palette.softSurface }}
                    >
                      <Text style={{ color: palette.heading, fontWeight: '800' }}>›</Text>
                    </Pressable>
                  </View>
                )}
              </View>
            );
          })()}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  heroWrap: { height: 320, position: 'relative', justifyContent: 'flex-end' },
  heroImg: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, width: '100%', height: '100%' },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(8, 52, 30, 0.66)',
  },
  heroBody: { padding: 18, paddingBottom: 20 },
  dateBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(9, 54, 31, 0.72)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 8,
  },
  heroTitle: { color: '#FFFFFF', fontSize: 32, fontWeight: '800', lineHeight: 38 },
  heroSub: { color: '#FCE29C', fontSize: 15, fontWeight: '700', marginTop: 4 },
  heroCaption: { color: 'rgba(255,255,255,0.85)', fontSize: 12, marginTop: 4, marginBottom: 12 },
  heroActions: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  heroBtn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 999 },
  dotsRow: { flexDirection: 'row', gap: 6, marginTop: 14 },
  dot: { height: 7, borderRadius: 999 },
  contentPad: { padding: 16, gap: 14 },
  pillarCard: {
    flexDirection: 'row',
    gap: 12,
    padding: 12,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
  },
  pillarImg: { width: 96, height: 106, borderRadius: 12 },
  learnPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  newsPanel: {
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
  },
  newsHeader: {
    backgroundColor: '#0E5B37',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  newsItem: {
    paddingBottom: 10,
    borderBottomWidth: 1,
  },
});
