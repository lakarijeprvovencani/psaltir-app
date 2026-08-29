import { Platform, Alert, Linking } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { getAllPsalms, type Psalm } from '../../lib/supabase';

export const DAILY_PSALM_NOTIFICATION_KEY = '@psalter_daily_psalm_notification';
export const DAILY_PSALM_STORAGE_KEY = '@psalter_daily_psalm';
export const DAILY_PSALM_DATE_KEY = '@psalter_daily_psalm_date';
const PREFIX = 'daily-psalm-';

export type DailyPsalmNotificationSettings = {
  enabled: boolean;
  hour: number;
  minute: number;
};

const DEFAULT_SETTINGS: DailyPsalmNotificationSettings = {
  enabled: false,
  hour: 8,
  minute: 0,
};

export function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function dayOfYear(date: Date) {
  const start = new Date(date.getFullYear(), 0, 0);
  return Math.floor((date.getTime() - start.getTime()) / 86400000);
}

export function pickPsalmForDate(psalms: Psalm[], date: Date) {
  if (psalms.length === 0) return null;
  return psalms[dayOfYear(date) % psalms.length];
}

export async function getDailyPsalmNotificationSettings(): Promise<DailyPsalmNotificationSettings> {
  try {
    const raw = await AsyncStorage.getItem(DAILY_PSALM_NOTIFICATION_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveDailyPsalmNotificationSettings(
  settings: DailyPsalmNotificationSettings
) {
  await AsyncStorage.setItem(DAILY_PSALM_NOTIFICATION_KEY, JSON.stringify(settings));
}

async function ensurePermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.status === 'granted') return true;

  const requested = await Notifications.requestPermissionsAsync();
  if (requested.status === 'granted') return true;

  Alert.alert(
    'Дозволе потребне',
    'Да бисте добијали псалам дана, укључите обавештења у подешавањима телефона.',
    [
      { text: 'Откажи', style: 'cancel' },
      { text: 'Подешавања', onPress: () => Linking.openSettings() },
    ]
  );
  return false;
}

function snippet(psalm: Psalm) {
  const line = (psalm.content?.[0] || psalm.title || '').replace(/\s+/g, ' ').trim();
  if (line.length <= 90) return line;
  return `${line.slice(0, 87)}…`;
}

async function cancelPsalmNotifications() {
  if (Platform.OS === 'web') return;

  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    scheduled
      .filter((item) => item.identifier.startsWith(PREFIX))
      .map((item) => Notifications.cancelScheduledNotificationAsync(item.identifier))
  );
}

export async function refreshDailyPsalmNotifications() {
  if (Platform.OS === 'web') return;

  const settings = await getDailyPsalmNotificationSettings();
  if (!settings.enabled) {
    await cancelPsalmNotifications();
    return;
  }

  const psalms = await getAllPsalms();
  if (psalms.length === 0) return;

  await cancelPsalmNotifications();

  const now = new Date();
  const savedDate = await AsyncStorage.getItem(DAILY_PSALM_DATE_KEY);
  const savedPsalmId = await AsyncStorage.getItem(DAILY_PSALM_STORAGE_KEY);
  const todaySavedPsalm =
    savedDate === now.toDateString() && savedPsalmId
      ? psalms.find((item) => item.id === parseInt(savedPsalmId, 10))
      : null;

  for (let i = 0; i < 14; i += 1) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    day.setHours(settings.hour, settings.minute, 0, 0);
    if (day <= now) continue;

    const psalm = i === 0 && todaySavedPsalm ? todaySavedPsalm : pickPsalmForDate(psalms, day);
    if (!psalm) continue;

    await Notifications.scheduleNotificationAsync({
      identifier: `${PREFIX}${dateKey(day)}`,
      content: {
        title: `Псалам дана · ${psalm.id}`,
        body: snippet(psalm),
        sound: true,
        data: { psalmId: psalm.id },
      },
      trigger: { type: 'date', date: day } as Notifications.NotificationTriggerInput,
    });
  }
}

export async function setDailyPsalmNotificationEnabled(enabled: boolean) {
  if (Platform.OS === 'web') {
    const current = await getDailyPsalmNotificationSettings();
    await saveDailyPsalmNotificationSettings({ ...current, enabled });
    if (enabled) {
      Alert.alert('Сачувано', 'Псалам дана ће стизати као обавештење на телефону.');
    }
    return true;
  }

  if (enabled) {
    const allowed = await ensurePermission();
    if (!allowed) return false;
  }

  const current = await getDailyPsalmNotificationSettings();
  const next = { ...current, enabled };
  await saveDailyPsalmNotificationSettings(next);

  if (!enabled) {
    await cancelPsalmNotifications();
    return true;
  }

  await refreshDailyPsalmNotifications();
  return true;
}

export async function setDailyPsalmNotificationTime(hour: number, minute: number) {
  const current = await getDailyPsalmNotificationSettings();
  const next = { ...current, hour, minute };
  await saveDailyPsalmNotificationSettings(next);
  if (next.enabled) {
    await refreshDailyPsalmNotifications();
  }
}
