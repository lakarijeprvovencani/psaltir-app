import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, ImageBackground, Switch } from 'react-native';
import { useRouter } from 'expo-router';
import { AlertCircle, Bell, BookMarked, BookOpen, Heart } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../src/contexts/ThemeContext';
import { useDailyPsalm } from '../../src/hooks/useDailyPsalm';
import { useDailyGospel } from '../../src/hooks/useDailyGospel';
import { useDailyPsalmNotification } from '../../src/hooks/useDailyPsalmNotification';
import { ResponsiveTitle } from '../../src/components/ResponsiveTitle';
import { SHORT_PRAYERS } from '../../src/lib/shortPrayers';

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { currentColors, isLightMode } = useTheme();
  const { psalm: dailyPsalm, loading: psalmLoading, error: psalmError } = useDailyPsalm();
  const { chapter: dailyGospel, gospel: dailyGospelBook, loading: gospelLoading } = useDailyGospel();
  const { settings: psalmNotify, busy: psalmNotifyBusy, setEnabled: setPsalmNotifyEnabled } = useDailyPsalmNotification();
  const [screenError, setScreenError] = useState<string | null>(null);
  const [prayerIndex, setPrayerIndex] = useState(0);
  const shortPrayer = SHORT_PRAYERS[prayerIndex];

  React.useEffect(() => {
    const timer = setInterval(() => {
      setPrayerIndex((prev) => (prev + 1) % SHORT_PRAYERS.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const psalmNotifyTime = `${String(psalmNotify.hour).padStart(2, '0')}:${String(psalmNotify.minute).padStart(2, '0')}`;

  const backgroundImage = isLightMode
    ? require('../../assets/images/bela_verzija_ruka.png')
    : require('../../assets/images/covek_ka_bogu.png');

  const FallbackUI = ({ error, onRetry }: { error: string; onRetry: () => void }) => (
    <View style={[styles.fallbackContainer, { backgroundColor: currentColors.primary }]}>
      <AlertCircle size={48} color={currentColors.accentGold} />
      <Text style={[styles.fallbackTitle, { color: currentColors.accentGold }]}>
        Дошло је до грешке
      </Text>
      <Text style={[styles.fallbackMessage, { color: currentColors.secondaryText }]}>
        {error}
      </Text>
      <TouchableOpacity
        style={[styles.fallbackButton, { backgroundColor: currentColors.accentGold }]}
        onPress={onRetry}
      >
        <Text style={[styles.fallbackButtonText, { color: currentColors.primary }]}>
          Покушај поново
        </Text>
      </TouchableOpacity>
    </View>
  );

  const retryScreen = () => {
    setScreenError(null);
  };

  if (screenError) {
    return <FallbackUI error={screenError} onRetry={retryScreen} />;
  }

  if (psalmError && !psalmLoading) {
    return <FallbackUI error="Грешка при учитавању псалма дана" onRetry={retryScreen} />;
  }

  const clip = (text: string, max = 52) => {
    const clean = text.replace(/\s+/g, ' ').trim().replace(/[,;:.…]+$/u, '');
    const cut = clean.length > max ? clean.slice(0, max).trim().replace(/[,;:.]+$/u, '') : clean;
    return `${cut}…`;
  };

  const psalmPreview = dailyPsalm
    ? clip(dailyPsalm.content?.[0] || dailyPsalm.title || '')
    : '';
  const gospelPreview = dailyGospel?.content?.[0]
    ? clip(dailyGospel.content[0])
    : '';

  return (
    <View style={[styles.container, { backgroundColor: currentColors.primary }]}>
      <ImageBackground
        key={isLightMode ? 'light-bg' : 'dark-bg'}
        source={backgroundImage}
        style={styles.backgroundImage}
        resizeMode="cover"
      >
        <View style={styles.overlay} />
        <ScrollView
          style={styles.scrollContainer}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.topBar, { paddingTop: Math.max(insets.top, 16) + 8 }]}>
            <TouchableOpacity
              style={[
                styles.supportChip,
                {
                  borderColor: currentColors.accentGold,
                  backgroundColor: isLightMode ? 'rgba(255,255,255,0.9)' : 'rgba(12,12,12,0.72)',
                },
              ]}
              onPress={() => router.push('/support')}
            >
              <Heart size={14} color={currentColors.accentGold} fill={currentColors.accentGold} />
              <Text style={[styles.supportChipText, { color: currentColors.accentGold }]}>Подржи апликацију</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.header}>
            <View style={[styles.headerTitleContainer, isLightMode && styles.headerTitleContainerLight]}>
              <ResponsiveTitle
                baseFontSize={30}
                minScale={0.6}
                maxScale={1.2}
                color={currentColors.accentGold}
                style={styles.headerTitle}
              >
                ПСАЛТИР
              </ResponsiveTitle>
            </View>
            <Text style={[styles.headerSubtitle, { color: isLightMode ? '#4A4A4A' : '#E8D9A0' }]}>
              Псалми · Јеванђеља · Молитве
            </Text>
          </View>

          <View style={styles.actionsContainer}>
            <View
              style={[
                styles.todayCard,
                {
                  backgroundColor: currentColors.cardBackground,
                  borderColor: currentColors.borderColor,
                },
              ]}
            >
              <View style={styles.todaySplit}>
                <TouchableOpacity
                  style={styles.todayCol}
                  onPress={() => {
                    if (dailyPsalm) router.push(`/psalm/${dailyPsalm.id}`);
                  }}
                  disabled={Boolean(psalmLoading || psalmError || !dailyPsalm)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.dailyLabel, { color: currentColors.accentGold }]}>ПСАЛАМ</Text>
                  {psalmLoading ? (
                    <Text style={[styles.dailyTitle, { color: currentColors.primaryText }]}>…</Text>
                  ) : dailyPsalm ? (
                    <>
                      <Text style={[styles.dailyTitle, { color: currentColors.primaryText }]}>
                        Псалам {dailyPsalm.id}
                      </Text>
                      <Text style={[styles.dailyQuote, { color: currentColors.secondaryText }]} numberOfLines={2}>
                        {psalmPreview}
                      </Text>
                      <Text style={[styles.dailyAction, { color: currentColors.accentGold }]}>Прочитај</Text>
                    </>
                  ) : (
                    <Text style={[styles.dailyQuote, { color: currentColors.secondaryText }]}>Нема псалма</Text>
                  )}
                </TouchableOpacity>

                <View style={[styles.todayDivider, { backgroundColor: currentColors.borderColor }]} />

                <TouchableOpacity
                  style={styles.todayCol}
                  onPress={() => {
                    if (dailyGospel) {
                      router.push(`/gospel-chapter/${dailyGospel.id}`);
                    } else {
                      router.push('/gospels');
                    }
                  }}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.dailyLabel, { color: currentColors.accentGold }]}>ЈЕВАНЂЕЉЕ</Text>
                  {gospelLoading ? (
                    <Text style={[styles.dailyTitle, { color: currentColors.primaryText }]}>…</Text>
                  ) : dailyGospel ? (
                    <>
                      <Text style={[styles.dailyTitle, { color: currentColors.primaryText }]}>
                        {dailyGospelBook?.short_name || ''} {dailyGospel.chapter_number}
                      </Text>
                      <Text style={[styles.dailyQuote, { color: currentColors.secondaryText }]} numberOfLines={2}>
                        {gospelPreview}
                      </Text>
                      <Text style={[styles.dailyAction, { color: currentColors.accentGold }]}>Прочитај</Text>
                    </>
                  ) : (
                    <Text style={[styles.dailyQuote, { color: currentColors.secondaryText }]}>Отвори јеванђеља</Text>
                  )}
                </TouchableOpacity>
              </View>

            </View>

            <View
              style={[
                styles.notifyCard,
                {
                  backgroundColor: currentColors.cardBackground,
                  borderColor: currentColors.borderColor,
                },
              ]}
            >
              <View style={styles.notifyRow}>
                <Bell size={16} color={currentColors.accentGold} />
                <View style={styles.notifyCopy}>
                  <Text style={[styles.notifyTitle, { color: currentColors.primaryText }]}>
                    Псалам дана · {psalmNotifyTime}
                  </Text>
                  <TouchableOpacity onPress={() => router.push('/reminders')} activeOpacity={0.7}>
                    <Text style={[styles.notifyHint, { color: currentColors.tertiaryText }]}>
                      Време мењате у Подсетницима
                    </Text>
                  </TouchableOpacity>
                </View>
                <Switch
                  value={psalmNotify.enabled}
                  onValueChange={(value) => { void setPsalmNotifyEnabled(value); }}
                  disabled={psalmNotifyBusy}
                  trackColor={{ false: currentColors.switchOffTrack, true: currentColors.switchOnTrack }}
                  thumbColor={psalmNotify.enabled ? currentColors.switchOnThumb : currentColors.switchOffThumb}
                  ios_backgroundColor={currentColors.switchOffTrack}
                />
              </View>
            </View>

            <View style={styles.bookList}>
              <TouchableOpacity
                style={[
                  styles.bookRow,
                  { backgroundColor: currentColors.cardBackground, borderColor: currentColors.borderColor },
                ]}
                onPress={() => router.push('/psalter')}
                activeOpacity={0.8}
              >
                <View style={[styles.bookIcon, { backgroundColor: currentColors.accentGold }]}>
                  <BookOpen size={20} color={currentColors.primary} />
                </View>
                <View style={styles.bookCopy}>
                  <Text style={[styles.bookTitle, { color: currentColors.primaryText }]}>Псалтир</Text>
                  <Text style={[styles.bookSub, { color: currentColors.tertiaryText }]}>150 псалама Давидових</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.bookRow,
                  { backgroundColor: currentColors.cardBackground, borderColor: currentColors.borderColor },
                ]}
                onPress={() => router.push('/gospels')}
                activeOpacity={0.8}
              >
                <View style={[styles.bookIcon, { backgroundColor: currentColors.accentRed }]}>
                  <BookOpen size={20} color="#FFFFFF" />
                </View>
                <View style={styles.bookCopy}>
                  <Text style={[styles.bookTitle, { color: currentColors.primaryText }]}>Јеванђеља</Text>
                  <Text style={[styles.bookSub, { color: currentColors.tertiaryText }]}>Матеј · Марко · Лука · Јован</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.bookRow,
                  { backgroundColor: currentColors.cardBackground, borderColor: currentColors.borderColor },
                ]}
                onPress={() => router.push('/prayerbook')}
                activeOpacity={0.8}
              >
                <View style={[styles.bookIcon, { backgroundColor: currentColors.accentRedDark }]}>
                  <BookMarked size={20} color="#FFFFFF" />
                </View>
                <View style={styles.bookCopy}>
                  <Text style={[styles.bookTitle, { color: currentColors.primaryText }]}>Молитвеник</Text>
                  <Text style={[styles.bookSub, { color: currentColors.tertiaryText }]}>Јутарње и вечерње молитве</Text>
                </View>
              </TouchableOpacity>
            </View>

            <View
              style={[
                styles.blessingCard,
                {
                  backgroundColor: currentColors.cardBackground,
                  borderColor: currentColors.borderColor,
                },
              ]}
            >
              <Text style={[styles.blessingLabel, { color: currentColors.accentGold }]}>
                {shortPrayer.title}
              </Text>
              <Text style={[styles.homeBlessing, { color: currentColors.primaryText }]}>
                {shortPrayer.text}
              </Text>
            </View>
          </View>
        </ScrollView>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.38)',
    zIndex: 1,
  },
  scrollContainer: {
    flex: 1,
    zIndex: 2,
  },
  scrollContent: {
    flexGrow: 1,
  },
  topBar: {
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  supportChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  supportChipText: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.4,
  },
  header: {
    paddingTop: 22,
    paddingHorizontal: 20,
    paddingBottom: 14,
    alignItems: 'center',
  },
  headerTitle: {
    textAlign: 'center',
    flexShrink: 1,
    width: '100%',
  },
  headerTitleContainer: {
    paddingHorizontal: 18,
    paddingVertical: 6,
    borderRadius: 8,
  },
  headerTitleContainerLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
  headerSubtitle: {
    fontSize: 13,
    marginTop: 8,
    letterSpacing: 1.2,
  },
  actionsContainer: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 12,
    paddingBottom: 20,
  },
  todayCard: {
    borderRadius: 14,
    borderWidth: 1.5,
    paddingVertical: 18,
    paddingHorizontal: 16,
  },
  todaySplit: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  todayCol: {
    flex: 1,
    paddingVertical: 2,
  },
  todayDivider: {
    width: 1,
    marginHorizontal: 14,
  },
  dailyLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.4,
    marginBottom: 8,
  },
  dailyTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  dailyQuote: {
    fontSize: 13,
    fontStyle: 'italic',
    lineHeight: 19,
    marginBottom: 10,
  },
  dailyAction: {
    fontSize: 12,
    fontWeight: '600',
  },
  notifyCard: {
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  notifyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  notifyHint: {
    fontSize: 11,
    marginTop: 3,
  },
  notifyCopy: {
    flex: 1,
  },
  notifyTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  bookList: {
    gap: 8,
  },
  bookRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 18,
    paddingHorizontal: 16,
  },
  bookIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookCopy: {
    flex: 1,
  },
  bookTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  bookSub: {
    fontSize: 12,
    marginTop: 3,
  },
  blessingCard: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 18,
    paddingVertical: 20,
    minHeight: 108,
    alignItems: 'center',
    justifyContent: 'center',
  },
  blessingLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  homeBlessing: {
    textAlign: 'center',
    fontSize: 16,
    fontStyle: 'italic',
    lineHeight: 24,
  },
  fallbackContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  fallbackTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  fallbackMessage: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  fallbackButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  fallbackButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
