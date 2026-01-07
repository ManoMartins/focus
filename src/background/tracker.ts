import { storage } from '../utils/storage';

const UNLOCK_DURATION = 300; // 5 minutes

export class Tracker {
  private currentTabId: number | null = null;
  private isIdle: boolean = false;
  private trackingInterval: NodeJS.Timeout | null = null;
  private processing: boolean = false;

  private currentSessionStart: number = 0;
  private currentSessionHost: string | null = null;
  private lastVolatilityLog: number = 0;

  constructor() {
    this.init();
  }

  public setTab(tabId: number | null) {
    // If tab changed, we might need to flush, but checkActivity handles host changes better.
    // However, if tabId becomes null (window minimized/closed?), flush immediately.
    if (tabId === null) {
      this.flushSession();
    }
    this.currentTabId = tabId;
  }

  public setIdle(idle: boolean) {
    if (idle) {
      this.flushSession();
    }
    this.isIdle = idle;
    console.log("Tracker: Idle state set to", idle);
  }

  public start() {
    if (this.trackingInterval) clearInterval(this.trackingInterval);
    console.log("Tracker: Started");

    this.trackingInterval = setInterval(async () => {
      if (this.isIdle || !this.currentTabId || this.processing) return;
      this.processing = true;
      try {
        await this.checkActivity();
      } catch (e) {
        console.error("Tracker Loop Error:", e);
      } finally {
        this.processing = false;
      }
    }, 1000);
  }

  public stop() {
    this.flushSession();
    if (this.trackingInterval) {
      clearInterval(this.trackingInterval);
      this.trackingInterval = null;
    }
  }

  // New Method: Flush current session
  private async flushSession() {
    if (!this.currentSessionHost || this.currentSessionStart === 0) return;

    const end = Date.now();
    const duration = Math.round((end - this.currentSessionStart) / 1000);

    if (duration > 2) { // Only log if > 2 seconds
      const data = await storage.get();
      const history = data.history || [];

      // Determine category
      const lists = data.lists || { study: [], blacklist: [] };
      let category: 'study' | 'distraction' | 'neutral' = 'neutral';
      if (lists.study.some(s => this.currentSessionHost!.includes(s))) category = 'study';
      else if (lists.blacklist.some(s => this.currentSessionHost!.includes(s))) category = 'distraction';

      history.push({
        hostname: this.currentSessionHost!,
        startTime: this.currentSessionStart,
        duration: duration,
        categoryId: category
      });

      // Limit history size to prevent overflow (e.g., last 10000 entries)
      if (history.length > 10000) history.shift();

      await storage.set({ history });
    }

    this.currentSessionHost = null;
    this.currentSessionStart = 0;
  }

  private async init() {
    // Initial tab check
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tabs.length > 0) {
      this.currentTabId = tabs[0].id || null;
    }
  }

  private async checkActivity() {
    if (!this.currentTabId) return;

    let tab;
    try {
      tab = await chrome.tabs.get(this.currentTabId);
    } catch (e) {
      this.flushSession(); // Tab closed
      return;
    }

    if (!tab || !tab.url) {
      this.flushSession();
      return;
    }

    const url = new URL(tab.url);
    const host = url.hostname;

    // Session Tracking Logic
    if (host !== this.currentSessionHost) {
      await this.flushSession();
      this.currentSessionHost = host;
      this.currentSessionStart = Date.now();
    }

    const data = await storage.get();
    const today = new Date().toLocaleDateString('en-CA');

    // Ensure stats exist
    if (!data.stats) data.stats = {};

    const lastRollover = data.last_rollover_check || "";

    // Check if we need to run rollover logic (New Day OR Retroactive fix)
    if (lastRollover !== today) {
      // 1. Rollover Check (Carry over unused time from yesterday)
      const oneDay = 24 * 60 * 60 * 1000;
      const yesterday = new Date(new Date(today).getTime() - oneDay).toLocaleDateString('en-CA');
      const prevStats = data.stats[yesterday];

      if (prevStats) {
        // Calculate Surplus
        const used = prevStats.distraction || 0;
        const earned = Math.floor((prevStats.study || 0) / (data.settings?.bonus_ratio || 6));
        const bonus = prevStats.extra_bonus || 0;
        const limit = data.settings?.daily_limit_distraction || 1800;

        const totalAvailable = limit + earned + bonus;
        const surplus = Math.max(0, totalAvailable - used);

        if (surplus > 0) {
          if (!data.settings) data.settings = { daily_limit_distraction: 1800, idle_threshold: 180, bonus_ratio: 6, saved_balance: 0 };
          data.settings.saved_balance = (data.settings.saved_balance || 0) + surplus;
          console.log(`Tracker: Rollover! Carried over ${surplus}s from ${yesterday}. New Bank: ${data.settings.saved_balance}`);
        }
      }

      // Update the checkpoint so we don't run this again today
      await storage.set({ last_rollover_check: today, settings: data.settings });
    }

    // Ensure today's stats exist (create if missing)
    if (!data.stats[today]) {
      data.stats[today] = { study: 0, distraction: 0 };
      await storage.set({ stats: data.stats });
    }
    const stats = data.stats;
    const lists = data.lists || { study: [], blacklist: [] };
    const settings = data.settings || { daily_limit_distraction: 1800, idle_threshold: 180, bonus_ratio: 6, saved_balance: 0 };
    const lastQuizPass = data.last_quiz_pass || 0;
    const lastStudyDate = data.last_study_date || today;

    // RN12 Dynamic Ratio Check - REMOVED to allow manual override
    // await this.checkDailyRatio(settings, stats, today);

    const isStudy = lists.study.some(site => host.includes(site));
    const isBlacklist = lists.blacklist.some(site => host.includes(site));

    let statsChanged = false;

    if (isStudy) {
      stats[today].study += 1;
      statsChanged = true;

      if (lastStudyDate !== today) {
        await storage.set({ last_study_date: today });
      }

      // RN12: Check Daily Goal (4h = 14400s)
      if (!stats[today].goal_met && stats[today].study >= 14400) {
        stats[today].goal_met = true;
        stats[today].extra_bonus = (stats[today].extra_bonus || 0) + 1800;
        chrome.notifications.create({
          type: 'basic',
          iconUrl: 'icons/icon128.png',
          title: 'Focus Français',
          message: 'Objectif de 4h atteint ! +30 min de bonus ! 🎉'
        });
      }

    } else if (isBlacklist) {
      // Logic for distraction
      let effectiveLimit = settings.daily_limit_distraction + (settings.saved_balance || 0); // Include Bank
      const penaltyActive = this.checkStreakPenalty(lastStudyDate, today);

      if (penaltyActive) {
        effectiveLimit = 0;
        // Wipe bank if penalty active
        if ((settings.saved_balance || 0) > 0) {
          settings.saved_balance = 0;
          storage.set({ settings });
        }
      } else {
        const continuous = Math.floor(stats[today].study / settings.bonus_ratio);
        const fixed = stats[today].extra_bonus || 0;
        effectiveLimit += continuous + fixed;
      }

      // Check if Limit Reached (Priority 1)
      if (stats[today].distraction >= effectiveLimit) {
        chrome.tabs.update(this.currentTabId, { url: chrome.runtime.getURL('src/blocked.html') });
        return; // BLOCK ACCESS
      }

      // Check Temporary Unlock (Priority 2)
      const unlocked = this.checkUnlock(lastQuizPass);
      if (!unlocked) {
        try {
          chrome.tabs.sendMessage(this.currentTabId, { type: 'SHOW_BLOCK_OVERLAY' });
        } catch (e) {
          // Ignored
        }
        return; // BLOCK ACCESS
      }

      // Allowed
      stats[today].distraction += 1;
      statsChanged = true;

      // Check for warning
      if (!penaltyActive && effectiveLimit - stats[today].distraction === 120) {
        this.notifyWarning();
      }
    }

    if (statsChanged) {
      await storage.set({ stats, settings });
    }

    // Volatility Logging (Hourly)
    if (Date.now() - this.lastVolatilityLog > 3600000) { // 1 hour
      this.lastVolatilityLog = Date.now();
      const earned = Math.floor(stats[today].study / settings.bonus_ratio);
      const limit = settings.daily_limit_distraction + earned + (stats[today].extra_bonus || 0);
      const balance = limit - stats[today].distraction;

      const analytics = data.analytics || {
        translationClicks: 0, wordsRead: 0,
        languageExposure: { fr: 0, pt: 0, en: 0, other: 0 },
        balanceHistory: [], grammarStats: {}
      };

      analytics.balanceHistory.push({ date: Date.now(), balance });
      // Keep last 168 hours (1 week)
      if (analytics.balanceHistory.length > 168) analytics.balanceHistory.shift();

      await storage.set({ analytics });
    }
  }

  /* 
  private async checkDailyRatio(settings: any, stats: any, today: string) {
    const oneDay = 24 * 60 * 60 * 1000;
    const yesterdayDate = new Date(new Date(today).getTime() - oneDay).toISOString().split('T')[0];
    const yesterdayStats = stats[yesterdayDate];

    let targetRatio = 6;
    if (yesterdayStats && yesterdayStats.study < 14400) {
      targetRatio = 12; // Penalty
    }

    if (settings.bonus_ratio !== targetRatio) {
      settings.bonus_ratio = targetRatio;
      await storage.set({ settings });
    }
  }
  */

  private checkUnlock(lastPass: number): boolean {
    return (Date.now() - lastPass) < (UNLOCK_DURATION * 1000);
  }

  private checkStreakPenalty(lastDate: string, today: string): boolean {
    const oneDay = 24 * 60 * 60 * 1000;
    const d1 = new Date(lastDate);
    const d2 = new Date(today);
    const diff = Math.round(Math.abs((d1.getTime() - d2.getTime()) / oneDay));
    return diff >= 2;
  }

  private notifyWarning() {
    chrome.notifications.create({
      type: 'basic',
      iconUrl: 'icons/icon128.png',
      title: 'Focus Français',
      message: 'Attention: 2 minutes restantes!'
    });
  }
}
