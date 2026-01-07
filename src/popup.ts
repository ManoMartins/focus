import './popup.css';
// import confetti from 'canvas-confetti'; // Removed for full-screen implementation

// Interfaces
interface Settings {
  daily_limit_distraction: number;
  idle_threshold: number;
  bonus_ratio: number;
  saved_balance?: number;
}

interface DailyStats {
  study: number;
  distraction: number;
  extra_bonus?: number;
  goal_met?: boolean;
}

const MOTS_DU_JOUR = [
  { word: "Épanouissement", trans: "Thriving / Fulfillment" },
  { word: "Flâner", trans: "To stroll aimlessly" },
  { word: "Dépaysement", trans: "Change of scenery" },
  { word: "Savoir-faire", trans: "Know-how" },
  { word: "Retrouvailles", trans: "Reunion" },
  { word: "Inoubliable", trans: "Unforgettable" },
  { word: "Lueur", trans: "Glimmer / Glow" }
];

document.addEventListener('DOMContentLoaded', () => {
  const studyTimeEl = document.getElementById('study-time');
  const distractionTimeEl = document.getElementById('distraction-time');
  const optionsBtn = document.getElementById('open-options');

  // New UI Elements
  const studyProgressVal = document.getElementById('study-progress-val');
  const studyProgressBar = document.getElementById('study-progress-bar');
  const mdjWord = document.getElementById('mdj-word');
  const mdjTranslation = document.getElementById('mdj-translation');

  if (optionsBtn) {
    optionsBtn.addEventListener('click', () => {
      if (chrome.runtime.openOptionsPage) {
        chrome.runtime.openOptionsPage();
      } else {
        window.open(chrome.runtime.getURL('src/options.html'));
      }
    });
  }

  document.getElementById('open-dashboard')?.addEventListener('click', () => {
    chrome.tabs.create({ url: 'src/dashboard.html' });
  });

  // Set Mot Du Jour
  if (mdjWord && mdjTranslation) {
    const random = MOTS_DU_JOUR[Math.floor(Math.random() * MOTS_DU_JOUR.length)];
    mdjWord.textContent = random.word;
    mdjTranslation.textContent = random.trans;
  }

  // Load stats
  const today = new Date().toLocaleDateString('en-CA');
  chrome.storage.local.get(['stats', 'settings'], (result) => {
    const settings = (result.settings || { daily_limit_distraction: 1800, idle_threshold: 180, bonus_ratio: 6, saved_balance: 0 }) as Settings;
    const allStats = (result.stats || {}) as Record<string, DailyStats>;
    const todayStats = allStats[today] || { study: 0, distraction: 0 };

    if (studyTimeEl) studyTimeEl.textContent = formatTime(todayStats.study);
    if (distractionTimeEl) distractionTimeEl.textContent = formatTime(todayStats.distraction);

    // Calculate Bonus & Balance
    const bonusTimeEl = document.getElementById('bonus-time');
    const remainingTimeEl = document.getElementById('remaining-time');
    const bank = settings.saved_balance || 0;

    const earnedBonus = Math.floor(todayStats.study / settings.bonus_ratio);
    const fixedBonus = todayStats.extra_bonus || 0;
    const totalBonus = earnedBonus + fixedBonus;

    // Total Limit = Daily Base + Bank + Bonus
    const effectiveLimit = settings.daily_limit_distraction + bank + totalBonus;
    const remaining = Math.max(0, effectiveLimit - todayStats.distraction);

    if (bonusTimeEl) {
      // Only show today's earned bonus in the green indicator
      bonusTimeEl.textContent = `+${formatTime(totalBonus)}`;
    }

    if (remainingTimeEl) {
      remainingTimeEl.textContent = formatTime(remaining);
      // Visual warning if low (< 5 mins = 300s)
      if (remaining < 300) {
        remainingTimeEl.classList.add('critical');
        remainingTimeEl.style.color = '#EF4444'; // Force override if needed
      } else {
        remainingTimeEl.classList.remove('critical');
        remainingTimeEl.style.color = '#1A2B48';
      }
    }

    // Update Progress Bar (Goal: 4h = 14400s)
    const goal = 14400;
    if (studyProgressVal && studyProgressBar) {
      studyProgressVal.textContent = formatTime(todayStats.study);
      const percent = Math.min(100, (todayStats.study / goal) * 100);
      studyProgressBar.style.width = `${percent}%`;

      // Confetti Celebration if Goal Met (Full Screen)
      if (todayStats.study >= goal) {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
          if (tabs[0]?.id) {
            chrome.tabs.sendMessage(tabs[0].id, { type: 'SHOW_CONFETTI' });
          }
        });
      }
    }
  });
});

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const h = Math.floor(m / 60);
  const remM = m % 60;

  if (h > 0) return `${h}h${remM.toString().padStart(2, '0')}`;
  return `${m}m`;
}
