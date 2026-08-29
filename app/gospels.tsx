import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, BookOpen } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { getGospels, type Gospel } from '../lib/supabase';
import { useTheme } from '../src/contexts/ThemeContext';
import { ResponsiveTitle } from '../src/components/ResponsiveTitle';

export default function GospelsScreen() {
  const router = useRouter();
  const { currentColors } = useTheme();
  const [gospels, setGospels] = useState<Gospel[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadGospels();
  }, []);

  const loadGospels = async () => {
    try {
      setLoading(true);
      setGospels(await getGospels());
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
          baseFontSize={20}
          minScale={0.7}
          maxScale={1.1}
          color={currentColors.accentGold}
          style={styles.headerTitle}
        >
          Јеванђеља
        </ResponsiveTitle>
        <View style={styles.headerRight} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.intro, { color: currentColors.secondaryText }]}>
          Четири светописамска јеванђеља, на српској ћирилици.
        </Text>

        {loading ? (
          <Text style={[styles.intro, { color: currentColors.tertiaryText }]}>Учитавање...</Text>
        ) : (
          gospels.map((gospel, index) => (
            <TouchableOpacity
              key={gospel.id}
              style={[styles.card, { borderColor: currentColors.borderColor, shadowColor: currentColors.accentGold }]}
              onPress={() => router.push(`/gospel/${gospel.id}`)}
            >
              <LinearGradient
                colors={
                  index % 2 === 0
                    ? ['#D4AF37', '#B8941F', '#5C1A1B']
                    : ['#B8941F', '#D4AF37', '#8B2635']
                }
                style={styles.cardGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <View style={styles.cardIcon}>
                  <BookOpen size={22} color="#FFFFFF" />
                </View>
                <Text style={styles.cardTitle}>{gospel.name}</Text>
                <Text style={styles.cardSubtitle}>{gospel.chapters_count} глава</Text>
              </LinearGradient>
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
  content: { paddingHorizontal: 20, paddingBottom: 40, gap: 14 },
  intro: {
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: 8,
  },
  card: {
    borderRadius: 15,
    overflow: 'hidden',
    borderWidth: 2,
  },
  cardGradient: {
    paddingVertical: 22,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  cardIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  cardTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  cardSubtitle: {
    color: '#FFFFFF',
    fontSize: 13,
    opacity: 0.85,
    marginTop: 4,
  },
});
