import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react-native';
import { getGospelChapterById, getGospelChapters, type GospelChapter } from '../../lib/supabase';
import { useTheme } from '../../src/contexts/ThemeContext';

export default function GospelChapterScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const chapterId = parseInt(id as string, 10);
  const { currentColors } = useTheme();
  const [chapter, setChapter] = useState<GospelChapter | null>(null);
  const [siblings, setSiblings] = useState<GospelChapter[]>([]);
  const [fontSize, setFontSize] = useState(18);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, [chapterId]);

  const load = async () => {
    try {
      setLoading(true);
      const data = await getGospelChapterById(chapterId);
      setChapter(data);
      if (data) {
        setSiblings(await getGospelChapters(data.gospel_id));
      }
    } finally {
      setLoading(false);
    }
  };

  const currentIndex = siblings.findIndex((item) => item.id === chapterId);
  const previous = currentIndex > 0 ? siblings[currentIndex - 1] : null;
  const next = currentIndex >= 0 && currentIndex < siblings.length - 1 ? siblings[currentIndex + 1] : null;

  return (
    <View style={[styles.container, { backgroundColor: currentColors.primary }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color={currentColors.accentGold} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: currentColors.accentGold }]} numberOfLines={1}>
          {chapter?.gospel?.short_name || 'Јеванђеље'} {chapter ? `· ${chapter.chapter_number}` : ''}
        </Text>
        <View style={styles.headerRight} />
      </View>

      {loading || !chapter ? (
        <Text style={[styles.loading, { color: currentColors.secondaryText }]}>
          {loading ? 'Учитавање...' : 'Глава није пронађена'}
        </Text>
      ) : (
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View
            style={[
              styles.titleSection,
              {
                backgroundColor: currentColors.cardBackground,
                borderColor: currentColors.borderColor,
              },
            ]}
          >
            <Text style={[styles.gospelName, { color: currentColors.accentGold }]}>
              {chapter.gospel?.name}
            </Text>
            <Text style={[styles.chapterName, { color: currentColors.primaryText }]}>
              {chapter.title}
            </Text>
          </View>

          <View style={styles.fontControls}>
            <Text style={[styles.fontLabel, { color: currentColors.secondaryText }]}>Величина текста:</Text>
            {[16, 18, 20].map((size) => (
              <TouchableOpacity
                key={size}
                style={[
                  styles.fontButton,
                  {
                    backgroundColor: currentColors.cardBackground,
                    borderColor: fontSize === size ? currentColors.accentGold : currentColors.borderColor,
                  },
                ]}
                onPress={() => setFontSize(size)}
              >
                <Text style={[styles.fontButtonText, { fontSize: size - 2, color: currentColors.primaryText }]}>А</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View
            style={[
              styles.verses,
              {
                backgroundColor: currentColors.cardBackground,
                borderColor: currentColors.borderColor,
              },
            ]}
          >
            {chapter.content.map((verse, index) => (
              <Text key={index} style={[styles.verse, { fontSize, color: currentColors.primaryText }]}>
                <Text style={[styles.verseNumber, { color: currentColors.accentGold }]}>{index + 1} </Text>
                {verse}
              </Text>
            ))}
          </View>

          <View style={styles.navigation}>
            <TouchableOpacity
              style={[
                styles.navButton,
                {
                  backgroundColor: currentColors.cardBackground,
                  borderColor: currentColors.borderColor,
                  opacity: previous ? 1 : 0.4,
                },
              ]}
              disabled={!previous}
              onPress={() => previous && router.replace(`/gospel-chapter/${previous.id}`)}
            >
              <ChevronLeft size={18} color={currentColors.accentGold} />
              <Text style={[styles.navText, { color: currentColors.accentGold }]}>
                {previous ? `Глава ${previous.chapter_number}` : '—'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.navButton,
                {
                  backgroundColor: currentColors.cardBackground,
                  borderColor: currentColors.borderColor,
                  opacity: next ? 1 : 0.4,
                },
              ]}
              disabled={!next}
              onPress={() => next && router.replace(`/gospel-chapter/${next.id}`)}
            >
              <Text style={[styles.navText, { color: currentColors.accentGold }]}>
                {next ? `Глава ${next.chapter_number}` : '—'}
              </Text>
              <ChevronRight size={18} color={currentColors.accentGold} />
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  backButton: { width: 40, height: 40, justifyContent: 'center' },
  headerTitle: { flex: 1, textAlign: 'center', fontSize: 16, fontWeight: '700' },
  headerRight: { width: 40 },
  loading: { textAlign: 'center', marginTop: 40 },
  content: { flex: 1, paddingHorizontal: 16 },
  titleSection: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 18,
    marginBottom: 14,
  },
  gospelName: { fontSize: 13, fontWeight: '600', letterSpacing: 1, marginBottom: 6 },
  chapterName: { fontSize: 22, fontWeight: '700' },
  fontControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  fontLabel: { fontSize: 13, marginRight: 4 },
  fontButton: {
    width: 36,
    height: 36,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fontButtonText: { fontWeight: '600' },
  verses: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 18,
    marginBottom: 16,
    gap: 12,
  },
  verse: { lineHeight: 28 },
  verseNumber: { fontWeight: '700', fontSize: 13 },
  navigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 36,
  },
  navButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 12,
  },
  navText: { fontSize: 13, fontWeight: '600' },
});
