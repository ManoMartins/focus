import { storage } from './utils/storage';
import { Tracker } from './background/tracker';
import { Settings } from './utils/types';

console.log("Focus Français: Background Service Worker starting...");

// Initialize Storage
storage.init();

// Initialize Tracker
const tracker = new Tracker();

// Listeners
chrome.runtime.onInstalled.addListener(() => {
  console.log("Installed.");
  storage.init();
  // Set idle threshold
  chrome.storage.local.get(['settings'], (res) => {
    const settings = res.settings as Settings;
    const threshold = settings?.idle_threshold || 180;
    chrome.idle.setDetectionInterval(threshold);
  });
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'QUIZ_PASSED') {
    chrome.storage.local.set({ last_quiz_pass: Date.now() });

    // Update Analytics (Tags)
    if (message.tags) {
      storage.get().then(data => {
        const analytics = data.analytics || {
          translationClicks: 0, wordsRead: 0,
          languageExposure: { fr: 0, pt: 0, en: 0, other: 0 },
          balanceHistory: [], grammarStats: {}
        };
        message.tags.forEach((tag: string) => {
          if (!analytics.grammarStats[tag]) analytics.grammarStats[tag] = { correct: 0, total: 0 };
          analytics.grammarStats[tag].correct += 1;
          analytics.grammarStats[tag].total += 1;
        });
        storage.set({ analytics });
      });
    }

    sendResponse({ success: true });

  } else if (message.type === 'QUIZ_FAILED') {
    applyPenalty();

    // Update Analytics (Tags)
    if (message.tags) {
      storage.get().then(data => {
        const analytics = data.analytics || {
          translationClicks: 0, wordsRead: 0,
          languageExposure: { fr: 0, pt: 0, en: 0, other: 0 },
          balanceHistory: [], grammarStats: {}
        };
        message.tags.forEach((tag: string) => {
          if (!analytics.grammarStats[tag]) analytics.grammarStats[tag] = { correct: 0, total: 0 };
          analytics.grammarStats[tag].total += 1;
        });
        storage.set({ analytics });
      });
    }

  } else if (message.type === 'ANALYTICS_LANGUAGE_STATS') {
    const { language, wordCount } = message.payload;
    storage.get().then(data => {
      const analytics = data.analytics || {
        translationClicks: 0, wordsRead: 0,
        languageExposure: { fr: 0, pt: 0, en: 0, other: 0 },
        balanceHistory: [], grammarStats: {}
      };

      // Update Word Counts
      analytics.wordsRead += wordCount;
      if (language === 'fr') analytics.languageExposure.fr += wordCount;
      else if (language === 'pt') analytics.languageExposure.pt += wordCount;
      else if (language === 'en') analytics.languageExposure.en += wordCount;
      else analytics.languageExposure.other += wordCount;

      storage.set({ analytics });
    });
  } else if (message.type === 'ANALYTICS_TRANSLATION_CLICK') {
    storage.get().then(data => {
      const analytics = data.analytics || {
        translationClicks: 0, wordsRead: 0,
        languageExposure: { fr: 0, pt: 0, en: 0, other: 0 },
        balanceHistory: [], grammarStats: {}
      };
      analytics.translationClicks += 1;
      storage.set({ analytics });
    });
  } else if (message.type === 'SUMMARIZE_REQUEST') {
    storage.get().then(data => {
      const apiKey = data.settings?.gemini_api_key;
      if (!apiKey) {
        sendResponse({ error: "Clé API manquante. Allez dans les options." });
        return;
      }

      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;
      const payload = {
        contents: [{
          parts: [{
            text: `Tu es un professeur de français. Résume l'article suivant en français simple (niveau A2/B1). Utilise maximum 3 paragraphes courts. Liste ensuite 3 mots-clés difficiles e explique eles em português.\n\nTexte:\n${message.text}`
          }]
        }]
      };

      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
        .then(res => res.json())
        .then(data => {
          if (data.error) {
            sendResponse({ error: data.error.message });
          } else {
            try {
              const text = data.candidates[0].content.parts[0].text;
              sendResponse({ success: true, summary: text });
            } catch (e) {
              sendResponse({ error: "Format de réponse inattendu de Gemini." });
            }
          }
        })
        .catch(err => {
          sendResponse({ error: "Erreur réseau: " + err.message });
        });
    });
    return true; // Keep channel open for async response
  } else if (message.type === 'OPEN_OPTIONS') {
    chrome.runtime.openOptionsPage();
  } else if (message.type === 'ANALYZE_DIFFICULTY_REQUESTT') {
    storage.get().then(data => {
      const apiKey = data.settings?.gemini_api_key;
      if (!apiKey) {
        // Fail silently or log, as this is auto-run on page load
        console.warn("API Key missing for difficulty analysis");
        return;
      }

      // User requested "gemma-3-4b" for this specific lighter task
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemma-3-4b-it:generateContent?key=${apiKey}`;
      const payload = {
        contents: [{
          parts: [{
            text: `Analyze the reading difficulty of this French text on a scale from 1 (Easy/A1) to 10 (Academic/C2). Return ONLY the number (integer 1-10).\n\nText: ${message.text.slice(0, 4000)}`
          }]
        }]
      };

      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
        .then(res => res.json())
        .then(data => {
          if (!data.error) {
            try {
              const text = data.candidates[0].content.parts[0].text.trim();
              const score = parseInt(text.match(/\d+/)?.[0] || "5");
              sendResponse({ success: true, score });
            } catch (e) {
              sendResponse({ error: "Parse error" });
            }
          } else {
            // Fallback to Gemini Flash if Gemma model not found (likely 404)
            // But for now, returning error as requested model might be specific
            sendResponse({ error: data.error.message });
          }
        })
        .catch(() => sendResponse({ error: "Network error" }));
    });
    return true;
  }
});

function applyPenalty() {
  const today = new Date().toISOString().split('T')[0];
  storage.get().then((data) => {
    if (data.stats && data.stats[today] && data.settings) {
      const stats = data.stats;
      const settings = data.settings;

      const earned = Math.floor(stats[today].study / settings.bonus_ratio);
      const limit = settings.daily_limit_distraction + earned;
      const used = stats[today].distraction;
      const balance = limit - used;

      if (balance > 0) {
        stats[today].distraction += Math.floor(balance * 0.2);
        storage.set({ stats });
      }
    }
  });
}

// Tab & Idle Events
chrome.tabs.onActivated.addListener((info) => {
  tracker.setTab(info.tabId);
});

chrome.tabs.onUpdated.addListener((_tabId, changeInfo) => {
  if (changeInfo.status === 'complete') {
    // If current tab updated, tracker handles it in next tick
  }
});

chrome.idle.onStateChanged.addListener((state) => {
  tracker.setIdle(state !== 'active');
});

// Start
tracker.start();
