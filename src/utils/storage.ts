import { StorageData, Settings, Lists, Stats } from './types';

const DEFAULT_SETTINGS: Settings = {
  daily_limit_distraction: 1800, // 30 minutes
  idle_threshold: 180, // 3 minutes
  bonus_ratio: 6,
  saved_balance: 0
};

const DEFAULT_LISTS: Lists = {
  study: ["duolingo.com", "tv5monde.com", "wikipedia.org"],
  blacklist: ["youtube.com", "instagram.com"]
};

export const storage = {
  get: async (): Promise<StorageData> => {
    return new Promise((resolve) => {
      chrome.storage.local.get(null, (result) => {
        resolve(result as StorageData);
      });
    });
  },

  set: async (data: Partial<StorageData>): Promise<void> => {
    return new Promise((resolve) => {
      chrome.storage.local.set(data, () => {
        resolve();
      });
    });
  },

  init: async (): Promise<void> => {
    const data = await storage.get();
    const updates: Partial<StorageData> = {};

    if (!data.settings) {
      updates.settings = DEFAULT_SETTINGS;
    }

    if (!data.lists) {
      updates.lists = DEFAULT_LISTS;
    }

    if (!data.stats) {
      const today = new Date().toLocaleDateString('en-CA');
      updates.stats = { [today]: { study: 0, distraction: 0 } };
    }

    // Initialize default last_study_date if missing
    if (!data.last_study_date) {
      const today = new Date().toLocaleDateString('en-CA');
      updates.last_study_date = today;
    }

    if (!data.analytics) {
      updates.analytics = {
        translationClicks: 0,
        wordsRead: 0,
        languageExposure: { fr: 0, pt: 0, en: 0, other: 0 },
        balanceHistory: [],
        grammarStats: {}
      };
    }

    if (Object.keys(updates).length > 0) {
      await storage.set(updates);
    }
  }
};
