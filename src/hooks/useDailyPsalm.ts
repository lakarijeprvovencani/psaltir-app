import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getAllPsalms, getPsalmById, type Psalm } from '../../lib/supabase';
import {
  DAILY_PSALM_DATE_KEY,
  DAILY_PSALM_STORAGE_KEY,
  pickPsalmForDate,
} from '../lib/dailyPsalmNotifications';

export function useDailyPsalm() {
  const [psalm, setPsalm] = useState<Psalm | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDailyPsalm();
  }, []);

  const loadDailyPsalm = async () => {
    try {
      setLoading(true);
      setError(null);

      const today = new Date().toDateString();
      const savedDate = await AsyncStorage.getItem(DAILY_PSALM_DATE_KEY);
      const savedPsalmId = await AsyncStorage.getItem(DAILY_PSALM_STORAGE_KEY);

      if (savedDate === today && savedPsalmId) {
        const psalmData = await getPsalmById(parseInt(savedPsalmId, 10));
        if (psalmData) {
          setPsalm(psalmData);
          return;
        }
      }

      await selectNewDailyPsalm();
    } catch (err) {
      console.error('Error loading daily psalm:', err);
      setError('Грешка при учитавању псалма дана');
    } finally {
      setLoading(false);
    }
  };

  const selectNewDailyPsalm = async () => {
    try {
      const allPsalms = await getAllPsalms();
      if (allPsalms.length === 0) {
        setError('Нема доступних псалама');
        return;
      }

      const selectedPsalm = pickPsalmForDate(allPsalms, new Date());
      if (!selectedPsalm) {
        setError('Нема доступних псалама');
        return;
      }

      await AsyncStorage.setItem(DAILY_PSALM_STORAGE_KEY, selectedPsalm.id.toString());
      await AsyncStorage.setItem(DAILY_PSALM_DATE_KEY, new Date().toDateString());
      setPsalm(selectedPsalm);
    } catch (err) {
      console.error('Error selecting new daily psalm:', err);
      setError('Грешка при одабиру псалма дана');
    }
  };

  const refreshDailyPsalm = async () => {
    await selectNewDailyPsalm();
  };

  return {
    psalm,
    loading,
    error,
    refreshDailyPsalm,
  };
}
