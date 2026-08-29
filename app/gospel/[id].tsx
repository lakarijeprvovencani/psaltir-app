import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { getGospelById, getGospelChapters, type Gospel, type GospelChapter } from '../../lib/supabase';
import { useTheme } from '../../src/contexts/ThemeContext';
import { ResponsiveTitle } from '../../src/components/ResponsiveTitle';

export default function GospelChaptersScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const gospelId = parseInt(id as string, 10);
  const { currentColors } = useTheme();
  const [gospel, setGospel] = useState<Gospel | null>(null);
  const [chapters, setChapters] = useState<GospelChapter[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, [gospelId]);

  const load = async () => {
    try {
      setLoading(true);
      const [gospelData, chapterData] = await Promise.all([
        getGospelById(gospelId),
        getGospelChapters(gospelId),
      ]);
      setGospel(gospelData);
      setChapters(chapterData);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: currentColors.primary }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color={currentColors.accentGold} />
        </TouchableOpacity>
        <ResponsiveTitle
          baseFontSize={18}
          minScale={0.7}
          maxScale={1.1}
          color={currentColors.accentGold}
          style={styles.headerTitle}
        >
          {gospel?.name || 'Јеванђеље'}
        </ResponsiveTitle>
        <View style={styles.headerRight} />
      </View>

      <ScrollView contentContainerStyle={styles.grid} showsVerticalScrollIndicator={false}>
        {loading ? (
          <Text style={[styles.loading, { color: currentColors.secondaryText }]}>Учитавање...</Text>
        ) : (
          chapters.map((chapter) => (
            <TouchableOpacity
              key={chapter.id}
              style={[
                styles.chapterCard,
                {
                  backgroundColor: currentColors.cardBackground,
                  borderColor: currentColors.borderColor,
                },
              ]}
              onPress={() => router.push(`/gospel-chapter/${chapter.id}`)}
            >
              <Text style={[styles.chapterNumber, { color: currentColors.accentGold }]}>
                {chapter.chapter_number}
              </Text>
              <Text style={[styles.chapterTitle, { color: currentColors.secondaryText }]}>
                {chapter.title}
              </Text>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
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
  headerTitle: { flex: 1, textAlign: 'center' },
  headerRight: { width: 40 },
  grid: {
    paddingHorizontal: 16,
    paddingBottom: 40,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  loading: { width: '100%', textAlign: 'center', marginTop: 24 },
  chapterCard: {
    width: '31%',
    minWidth: 96,
    flexGrow: 1,
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  chapterNumber: {
    fontSize: 22,
    fontWeight: '700',
  },
  chapterTitle: {
    fontSize: 12,
    marginTop: 4,
  },
});
