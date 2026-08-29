export const ANDROID_REWARDED_AD_UNIT_ID = 'ca-app-pub-2192989097628166/9858962072';
export const IOS_REWARDED_AD_UNIT_ID = 'ca-app-pub-2192989097628166/8448360836';

export function shouldSimulateSupportVideo() {
  return __DEV__;
}

export function canShowSupportVideo() {
  return true;
}

export async function showSupportRewardedAd(): Promise<'watched' | 'dismissed' | 'unavailable'> {
  if (!IOS_REWARDED_AD_UNIT_ID) return 'unavailable';

  try {
    const ads = require('react-native-google-mobile-ads');
    await ads.default().initialize();

    const unitId = __DEV__ ? ads.TestIds.REWARDED : IOS_REWARDED_AD_UNIT_ID;
    const rewarded = ads.RewardedAd.createForAdRequest(unitId, {
      requestNonPersonalizedAdsOnly: true,
    });

    return await new Promise((resolve) => {
      let earned = false;

      const finish = (result: 'watched' | 'dismissed' | 'unavailable') => {
        unsubLoaded();
        unsubEarned();
        unsubClosed();
        unsubError();
        resolve(result);
      };

      const unsubLoaded = rewarded.addAdEventListener(ads.RewardedAdEventType.LOADED, () => {
        rewarded.show();
      });
      const unsubEarned = rewarded.addAdEventListener(ads.RewardedAdEventType.EARNED_REWARD, () => {
        earned = true;
      });
      const unsubClosed = rewarded.addAdEventListener(ads.AdEventType.CLOSED, () => {
        finish(earned ? 'watched' : 'dismissed');
      });
      const unsubError = rewarded.addAdEventListener(ads.AdEventType.ERROR, () => {
        finish('unavailable');
      });

      rewarded.load();
    });
  } catch {
    return 'unavailable';
  }
}
