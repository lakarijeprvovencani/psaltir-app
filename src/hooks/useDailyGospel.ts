import { useEffect, useState } from 'react';
import {
  getGospelById,
  getGospelChapterById,
  getGospelChapterSummaries,
  type Gospel,
  type GospelChapter,
} from '../../lib/supabase';

function dayOfYear(date = new Date()) {
  const start = new Date(date.getFullYear(), 0, 0);
  return Math.floor((date.getTime() - start.getTime()) / 86400000);
}

export function useDailyGospel() {
  const [chapter, setChapter] = useState<GospelChapter | null>(null);
  const [gospel, setGospel] = useState<Gospel | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        setLoading(true);
        setError(null);

        const summaries = await getGospelChapterSummaries();
        if (summaries.length === 0) {
          if (!cancelled) {
            setError('Нема доступних јеванђеља');
          }
          return;
        }

        const picked = summaries[dayOfYear() % summaries.length];
        const [chapterData, gospelData] = await Promise.all([
          getGospelChapterById(picked.id),
          getGospelById(picked.gospel_id),
        ]);

        if (!cancelled) {
          setChapter(chapterData);
          setGospel(gospelData);
        }
      } catch (err) {
        console.error('Error loading daily gospel:', err);
        if (!cancelled) {
          setError('Грешка при учитавању јеванђеља дана');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return { chapter, gospel, loading, error };
}
