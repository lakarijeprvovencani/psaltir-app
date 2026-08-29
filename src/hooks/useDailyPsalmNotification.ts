import { useCallback, useEffect, useState } from 'react';
import {
  getDailyPsalmNotificationSettings,
  setDailyPsalmNotificationEnabled,
  setDailyPsalmNotificationTime,
  type DailyPsalmNotificationSettings,
} from '../lib/dailyPsalmNotifications';

const DEFAULT_SETTINGS: DailyPsalmNotificationSettings = {
  enabled: false,
  hour: 8,
  minute: 0,
};

export function useDailyPsalmNotification() {
  const [settings, setSettings] = useState<DailyPsalmNotificationSettings>(DEFAULT_SETTINGS);
  const [busy, setBusy] = useState(false);

  const reload = useCallback(async () => {
    const next = await getDailyPsalmNotificationSettings();
    setSettings(next);
    return next;
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const setEnabled = useCallback(async (enabled: boolean) => {
    setBusy(true);
    try {
      const ok = await setDailyPsalmNotificationEnabled(enabled);
      await reload();
      return ok;
    } finally {
      setBusy(false);
    }
  }, [reload]);

  const setTime = useCallback(async (hour: number, minute: number) => {
    await setDailyPsalmNotificationTime(hour, minute);
    await reload();
  }, [reload]);

  return {
    settings,
    busy,
    setEnabled,
    setTime,
    reload,
  };
}
