export interface Settings {
  daily_limit_distraction: number;
  idle_threshold: number;
  bonus_ratio: number;
  master_switch?: boolean;
  firebase_key?: string;
  gemini_api_key?: string; // Google AI Studio Key
  saved_balance?: number; // Accumulated credits from previous days
}

export interface Lists {
  study: string[];
  blacklist: string[];
}

export interface DailyStats {
  study: number;
  distraction: number;
  extra_bonus?: number; // For one-time bonuses (like hitting daily goal)
  goal_met?: boolean;
}

export interface Stats {
  [date: string]: DailyStats;
}

export interface SessionLog {
  hostname: string;
  startTime: number;
  duration: number; // seconds
  categoryId: 'study' | 'distraction' | 'neutral';
}

export interface Analytics {
  translationClicks: number;
  wordsRead: number;
  languageExposure: {
    fr: number;
    pt: number;
    en: number;
    other: number;
  };
  balanceHistory: { date: number, balance: number }[];
  grammarStats: { [tag: string]: { correct: number, total: number } };
}

export interface StorageData {
  settings?: Settings;
  lists?: Lists;
  stats?: Stats;
  history?: SessionLog[];
  analytics?: Analytics;
  last_quiz_pass?: number;
  last_study_date?: string;
  last_rollover_check?: string;
}
