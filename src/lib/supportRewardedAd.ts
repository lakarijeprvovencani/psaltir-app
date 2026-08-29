import { Platform } from 'react-native';

export const ANDROID_REWARDED_AD_UNIT_ID = 'ca-app-pub-2192989097628166/9858962072';

export function shouldSimulateSupportVideo() {
  return true;
}

export function canShowSupportVideo() {
  return Platform.OS === 'ios' || Platform.OS === 'android' || __DEV__;
}

export async function showSupportRewardedAd(): Promise<'watched' | 'dismissed' | 'unavailable'> {
  return 'unavailable';
}
