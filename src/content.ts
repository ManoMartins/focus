import { franc } from 'franc-min';
import confetti from 'canvas-confetti';

// RF08: Vocabulary Injection Dictionary (A2/B1)
const replacementDict: { [key: string]: string } = {
  "mas": "mais",
  "mais": "mais",
  "porque": "parce que",
  "no entanto": "cependant",
  "às vezes": "parfois",
  "sempre": "toujours",
  "frequentemente": "souvent",
  "então": "donc",
  "portanto": "donc",
  "talvez": "peut-être",
  "hoje": "aujourd'hui",
  "amanhã": "demain",
  "mas também": "mais aussi",
  "especialmente": "surtout",
  "de acordo com": "selon",
  "durante": "pendant",
  "depois": "après",
  "antes": "avant",
  "quase": "presque",
  "já": "déjà",
  "muito": "beaucoup"
  // Note: Simple replacements can be risky with casing/context, but okay for MVP.
};

function injectVocabulary() {
  const walker = document.createTreeWalker(
    document.body,
    NodeFilter.SHOW_TEXT,
    null
  );

  let node;
  while (node = walker.nextNode()) {
    if (node.nodeValue && node.nodeValue.trim().length > 0) {
      // Very basic replacement.
      // Ideally use regex with word boundaries
      let text = node.nodeValue;
      let changed = false;

      for (const [pt, fr] of Object.entries(replacementDict)) {
        const regex = new RegExp(`\\b${pt}\\b`, 'gi');
        if (regex.test(text)) {
          text = text.replace(regex, (match) => {
            // Preserve Case
            if (match[0] === match[0].toUpperCase()) {
              return fr.charAt(0).toUpperCase() + fr.slice(1);
            }
            return fr;
          });
          changed = true;
        }
      }

      if (changed) {
        node.nodeValue = text;
      }
    }
  }
}

// RF09: Language Detection on Google
function checkGoogleSearch() {
  if (window.location.hostname.includes('google')) {
    const params = new URLSearchParams(window.location.search);
    const query = params.get('q');
    if (query) {
      const detected = franc(query, { minLength: 3, only: ['fra', 'por', 'eng'] });

      if (detected !== 'fra' && detected !== 'und') {
        const existing = document.getElementById('focus-francais-alert-host');
        if (!existing) {
          const host = document.createElement('div');
          host.id = 'focus-francais-alert-host';
          host.style.position = 'fixed';
          host.style.top = '120px';
          host.style.right = '24px';
          host.style.zIndex = '2147483647';
          document.body.appendChild(host);

          const shadow = host.attachShadow({ mode: 'open' });
          const translateUrl = `https://translate.google.com/?sl=auto&tl=fr&text=${encodeURIComponent(query)}&op=translate`;

          shadow.innerHTML = `
            <style>
              @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600&family=JetBrains+Mono:wght@700&display=swap');
              
              :host {
                font-family: 'Inter', sans-serif;
              }

              .banner {
                background: #FFFFFF; /* Match Popup Card */
                border: 1px solid #E2E8F0; /* Match Popup Border */
                border-left: 4px solid #EF4444; /* Match Popup Accent (Red Alert) */
                border-radius: 12px;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08); /* Minimalist Shadow */
                width: 280px;
                display: flex;
                flex-direction: column;
                overflow: hidden;
                transform: translateX(20px);
                opacity: 0;
                transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
                font-family: 'Inter', sans-serif;
              }

              .banner.visible {
                transform: translateX(0);
                opacity: 1;
              }

              .header-content {
                padding: 16px 16px 8px 16px;
                display: flex;
                align-items: center;
                gap: 10px;
                position: relative;
              }

              .header-icon {
                font-size: 18px;
              }

              .header-title {
                margin: 0;
                font-family: 'JetBrains Mono', monospace; /* Match Popup Headers */
                font-size: 12px;
                font-weight: 700;
                color: #1A2B48; /* Navy Blue */
                text-transform: uppercase;
                letter-spacing: 0.5px;
              }

              .close-btn {
                position: absolute;
                top: 12px;
                right: 12px;
                background: transparent;
                border: none;
                color: #9CA3AF;
                width: 20px;
                height: 20px;
                font-size: 18px;
                line-height: 1;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: color 0.2s;
              }
              .close-btn:hover {
                color: #EF4444; /* Red Hover */
              }

              .body {
                padding: 0 16px 16px 16px;
              }

              .message {
                margin: 4px 0 16px 0;
                font-size: 13px;
                line-height: 1.5;
                color: #64748B; /* Text Light from Popup */
              }

              .highlight {
                color: #1A2B48;
                font-family: 'JetBrains Mono', monospace;
                font-weight: 700;
                background: #F1F5F9;
                padding: 2px 4px;
                border-radius: 4px;
                font-size: 11px;
              }

              .btn-translate {
                display: block;
                width: 100%;
                background: #1A2B48; /* Primary Navy */
                color: white;
                text-decoration: none;
                padding: 10px 0;
                border-radius: 8px; /* Standard Radius */
                text-align: center;
                font-size: 12px;
                font-weight: 600;
                border: none;
                cursor: pointer;
                transition: transform 0.2s, opacity 0.2s;
              }
              .btn-translate:hover {
                transform: translateY(-1px);
                opacity: 0.95;
                box-shadow: 0 4px 6px rgba(26, 43, 72, 0.2);
              }

            </style>

            <div class="banner">
              <div class="header-content">
                <span class="header-icon">🇫🇷</span>
                <h3 class="header-title">Focus Français</h3>
                <button class="close-btn">×</button>
              </div>
              
              <div class="body">
                <p class="message">
                  Détection : <span class="highlight">${detected === 'por' ? 'PORTUGAIS' : 'ANGLAIS'}</span><br>
                  Passez au Français pour le niveau C9.
                </p>
                <a href="${translateUrl}" target="_blank" class="btn-translate">
                  Traduire ➜
                </a>
              </div>
            </div>
          `;

          // Animate In
          requestAnimationFrame(() => {
            const banner = shadow.querySelector('.banner');
            if (banner) banner.classList.add('visible');
          });

          // Close Handler
          shadow.querySelector('.close-btn')?.addEventListener('click', () => {
            const banner = shadow.querySelector('.banner');
            if (banner) {
              banner.classList.remove('visible');
              banner.style.transform = 'translateX(20px)';
            }
            setTimeout(() => host.remove(), 400);
          });
        }
      }
    }
  }
}

// Analytics: DED (Daily Exposure Density)
function analyzePageLanguage() {
  // Simple word count estimation
  const text = document.body.innerText || "";
  const words = text.trim().split(/\s+/).length;

  // Don't analyze empty or very short pages
  if (words < 50) return;

  // Sampling text for detection (max 2000 chars to save performace)
  const sample = text.slice(0, 2000);
  const detected = franc(sample, { minLength: 10, only: ['fra', 'por', 'eng'] });

  let language = 'other';
  if (detected === 'fra') language = 'fr';
  else if (detected === 'por') language = 'pt';
  else if (detected === 'eng') language = 'en';

  chrome.runtime.sendMessage({
    type: 'ANALYTICS_LANGUAGE_STATS',
    payload: {
      language,
      wordCount: words
    }
  });
}

// RF10: Smart Summarizer (Prompt API)
async function checkSummarizerEligibility() {
  try {
    const data = await chrome.storage.local.get('lists');
    const studySites = data.lists?.study || [];
    const host = window.location.hostname;

    // Check if host matches any study site
    if (studySites.some((site: string) => host.includes(site))) {
      injectSummarizerButton();
      injectDifficultyBadge(); // New Feature: Reading Difficulty
    }
  } catch (e) {
    console.error("Focus Français: Failed to check summarizer eligibility", e);
  }
}

function injectDifficultyBadge() {
  const existing = document.getElementById('focus-difficulty-badge');
  if (existing) return;

  const badge = document.createElement('div');
  badge.id = 'focus-difficulty-badge';
  // Checkmark icon placeholder, will update with number
  badge.innerHTML = `<span class="focus-loader">⏳</span>`;

  Object.assign(badge.style, {
    position: 'fixed',
    top: '20px',
    right: '20px',
    zIndex: '2147483647',
    padding: '8px 12px',
    background: '#1A2B48',
    color: 'white',
    borderRadius: '8px',
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '13px',
    fontWeight: '700',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    transition: 'all 0.3s ease',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    opacity: '0.9',
    cursor: 'help'
  });

  document.body.appendChild(badge);

  // Extract text and analyze
  const text = extractContent();
  if (text.length < 100) {
    badge.remove();
    return;
  }

  chrome.runtime.sendMessage({
    type: 'ANALYZE_DIFFICULTY_REQUEST',
    text: text.slice(0, 5000)
  }, (res) => {
    if (chrome.runtime.lastError || !res || res.error) {
      badge.innerHTML = "⚠️";
      badge.title = res?.error || "Erreur IA";
      return;
    }

    const score = res.score;
    let color = '#22c55e'; // Green
    let label = 'FADILE';

    if (score >= 8) {
      color = '#ef4444'; // Red
      label = 'DIFFICILE';
    } else if (score >= 5) {
      color = '#eab308'; // Yellow
      label = 'MOYEN';
    }

    badge.style.borderLeft = `4px solid ${color}`;
    badge.innerHTML = `
      <span style="color: ${color}; font-size: 16px;">${score}</span>
      <span style="opacity: 0.8; font-size: 11px; text-transform: uppercase;">${label}</span>
      <span style="font-size: 10px; opacity: 0.5;">/10</span>
    `;
    badge.title = `Niveau de difficulté suggéré par Gemma-3-4b (${score}/10)`;
  });
}

function injectSummarizerButton() {
  const existing = document.getElementById('focus-summarizer-btn');
  if (existing) return;

  const btn = document.createElement('button');
  btn.id = 'focus-summarizer-btn';
  btn.innerHTML = `<span style="font-size: 20px;">🧠</span>`;
  btn.title = "Résumer avec IA";

  Object.assign(btn.style, {
    position: 'fixed',
    bottom: '24px',
    left: '24px',
    zIndex: '2147483647',
    width: '56px',
    height: '56px',
    borderRadius: '50%',
    backgroundColor: '#1A2B48',
    color: 'white',
    border: 'none',
    boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'transform 0.2s, background 0.2s'
  });

  btn.onmouseenter = () => { btn.style.transform = 'scale(1.1)'; btn.style.backgroundColor = '#2a4165'; };
  btn.onmouseleave = () => { btn.style.transform = 'scale(1)'; btn.style.backgroundColor = '#1A2B48'; };

  btn.addEventListener('click', handleSummarizeClick);

  document.body.appendChild(btn);
}

async function handleSummarizeClick() {
  const btn = document.getElementById('focus-summarizer-btn');
  if (btn) btn.style.animation = 'spin 1s linear infinite';

  // Create styles for spinner if not exists
  if (!document.getElementById('focus-spin-style')) {
    const style = document.createElement('style');
    style.id = 'focus-spin-style';
    style.innerHTML = `@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`;
    document.head.appendChild(style);
  }

  try {
    const text = extractContent();
    if (text.split(' ').length < 50) {
      alert("Texte trop court pour être résumé.");
      if (btn) btn.style.animation = 'none';
      return;
    }

    let summary = "";

    // Send request to background script (Google AI)
    chrome.runtime.sendMessage({
      type: 'SUMMARIZE_REQUEST',
      text: text.slice(0, 10000) // Limit payload
    }, (response) => {
      if (chrome.runtime.lastError) {
        console.error(chrome.runtime.lastError);
        alert("Erreur de communication avec l'extension.");
        if (btn) btn.style.animation = 'none';
        return;
      }

      if (response && response.success) {
        showSummaryOverlay(document.title, response.summary);
      } else {
        const errorMsg = response?.error || "Erreur inconnue.";
        if (errorMsg.includes("Clé API")) {
          const setup = confirm("⚠️ " + errorMsg + "\n\nVoulez-vous ouvrir les réglages ?");
          if (setup) chrome.runtime.sendMessage({ type: 'OPEN_OPTIONS' });
        } else {
          alert("Erreur IA: " + errorMsg);
        }
      }
      if (btn) btn.style.animation = 'none';
    });

    // Don't remove animation here, wait for callback
    return;

  } catch (e) {
    console.error("Summarization failed", e);
    alert("Erreur lors du résumé. Vérifiez la console.");
    if (btn) btn.style.animation = 'none';
  }

}


function extractContent(): string {
  // Heuristic 1: Article tag
  const article = document.querySelector('article');
  if (article) return article.innerText;

  // Heuristic 2: Main role
  const main = document.querySelector('[role="main"]');
  if (main) return (main as HTMLElement).innerText;

  // Heuristic 3: Largest text block identification could go here, but fallback to body for MVP
  return document.body.innerText;
}

function showSummaryOverlay(title: string, content: string) {
  const existing = document.getElementById('focus-summary-overlay');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.id = 'focus-summary-overlay';
  Object.assign(overlay.style, {
    position: 'fixed', top: '0', left: '0', width: '100%', height: '100%',
    backgroundColor: 'rgba(0,0,0,0.5)', zIndex: '2147483648',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    backdropFilter: 'blur(4px)'
  });

  const card = document.createElement('div');
  Object.assign(card.style, {
    backgroundColor: 'white', width: '90%', maxWidth: '600px',
    maxHeight: '80vh', overflowY: 'auto', borderRadius: '16px',
    padding: '32px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
    fontFamily: '"Inter", sans-serif', animation: 'slideUp 0.3s ease'
  });

  card.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:24px;">
      <h2 style="margin:0; font-size:20px; color:#1A2B48;">🧠 Résumé Intelligent</h2>
      <button id="close-summary" style="background:none; border:none; font-size:24px; cursor:pointer;">&times;</button>
    </div>
    <h3 style="font-size:16px; color:#64748B; margin-bottom:16px;">${title}</h3>
    <div style="font-size:15px; line-height:1.6; color:#334155; white-space: pre-wrap;">${content}</div>
  `;

  overlay.appendChild(card);
  document.body.appendChild(overlay);

  document.getElementById('close-summary')?.addEventListener('click', () => overlay.remove());
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) overlay.remove();
  });
}

// Run functions
// Delay slightly to ensure page load
setTimeout(() => {
  try {
    injectVocabulary();
    checkGoogleSearch();
    analyzePageLanguage();
    checkSummarizerEligibility();
  } catch (e) {
    console.error("Focus Français content script error:", e);
  }
}, 1000);

// --- Quiz Overlay Logic ---

let overlayShadow: ShadowRoot | null = null;
let overlayWrapper: HTMLElement | null = null;

// Only listen once
chrome.runtime.onMessage.addListener((request, _sender, _sendResponse) => {
  if (request.type === 'SHOW_BLOCK_OVERLAY') {
    if (!document.getElementById('focus-francais-overlay-host')) {
      createQuizOverlay();
    }
  } else if (request.type === 'SHOW_LIMIT_REACHED') {
    if (!document.getElementById('focus-francais-blocked-host')) {
      createBlockedOverlay();
    }
  } else if (request.type === 'SHOW_CONFETTI') {
    confetti({
      particleCount: 150,
      spread: 100,
      origin: { y: 0.6 },
      zIndex: 2147483647 // Max z-index to ensure visibility
    });
  }
});

// ... (Quiz Code remains) ...

// --- Limit Reached Overlay Logic ---

let blockedShadow: ShadowRoot | null = null;
let blockedWrapper: HTMLElement | null = null;

function createBlockedOverlay() {
  // Ensure exclusive
  if (overlayWrapper) {
    overlayWrapper.remove();
    overlayWrapper = null;
  }

  const host = document.createElement('div');
  host.id = 'focus-francais-blocked-host';
  host.style.position = 'fixed';
  host.style.top = '0';
  host.style.left = '0';
  host.style.width = '100vw';
  host.style.height = '100vh';
  host.style.zIndex = '2147483647';

  blockedShadow = host.attachShadow({ mode: 'open' });
  document.body.appendChild(host);
  blockedWrapper = host;

  const style = document.createElement('style');
  style.textContent = `
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@700&display=swap');
        
        :host {
            font-family: 'Inter', sans-serif;
            color: #1A2B48;
        }

        .backdrop {
            position: absolute;
            top: 0; left: 0; width: 100%; height: 100%;
            backdrop-filter: blur(15px);
            background: rgba(248, 249, 250, 0.85); /* Off-white tinted blur */
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .card {
            background: #F8F9FA;
            border-radius: 12px;
            box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
            width: 480px;
            padding: 40px;
            text-align: center;
            border: 1px solid #E5E7EB;
            display: flex;
            flex-direction: column;
            align-items: center;
        }

        .header-status {
            display: flex;
            align-items: center;
            gap: 8px;
            margin-bottom: 24px;
        }

        .status-dot {
            width: 8px;
            height: 8px;
            background-color: #EF4444;
            border-radius: 50%;
            animation: pulse-red 2s infinite;
        }

        .status-text {
            font-family: 'Inter', sans-serif;
            font-weight: 700;
            font-size: 0.75rem;
            letter-spacing: 1.5px;
            color: #1A2B48;
            text-transform: uppercase;
        }

        .balance-display {
            font-family: 'JetBrains Mono', monospace;
            font-size: 3rem;
            font-weight: 700;
            color: #EF4444;
            margin-bottom: 8px;
            line-height: 1;
        }

        .study-label {
            font-size: 0.875rem;
            color: #1A2B48;
            margin-bottom: 12px;
            font-weight: 500;
        }

        .load-track {
            width: 100%;
            height: 6px;
            background: #E5E7EB;
            border-radius: 3px;
            margin-bottom: 32px;
            overflow: hidden;
        }

        .load-bar {
            height: 100%;
            background: #1A2B48;
            width: 0%; 
            border-radius: 3px;
        }

        .btn {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 100%;
            padding: 14px;
            border-radius: 8px;
            font-weight: 600;
            font-size: 0.95rem;
            cursor: pointer;
            transition: all 0.2s;
            text-decoration: none;
            box-sizing: border-box;
            margin-bottom: 12px;
        }

        .btn-primary {
            background: #F59E0B; /* Gold-ish Yellow */
            color: white;
            border: none;
            box-shadow: 0 4px 6px -1px rgba(245, 158, 11, 0.3);
        }
        .btn-primary:hover { transform: translateY(-1px); box-shadow: 0 6px 8px -1px rgba(245, 158, 11, 0.4); }

        .btn-secondary {
            background: transparent;
            border: 1px solid #1A2B48;
            color: #1A2B48;
        }
        .btn-secondary:hover { background: rgba(26, 43, 72, 0.05); }

        .footer {
            margin-top: 24px;
            width: 100%;
            display: flex;
            justify-content: space-between;
            font-size: 0.75rem;
            color: #6B7280;
            font-family: 'JetBrains Mono', monospace;
        }

        .panic-link {
            margin-top: 16px;
            font-size: 0.75rem;
            color: #EF4444;
            text-decoration: none;
            opacity: 0.8;
            cursor: pointer;
            border: none;
            background: none;
        }
        .panic-link:hover { text-decoration: underline; opacity: 1; }

        @keyframes pulse-red {
            0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4); }
            70% { box-shadow: 0 0 0 6px rgba(239, 68, 68, 0); }
            100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
        }
    `;
  blockedShadow.appendChild(style);

  const backdrop = document.createElement('div');
  backdrop.className = 'backdrop';
  blockedShadow.appendChild(backdrop);

  const card = document.createElement('div');
  card.className = 'card';
  backdrop.appendChild(card);

  card.innerHTML = `
        <div class="header-status">
            <div class="status-dot"></div>
            <span class="status-text">Accès Refusé</span>
        </div>

        <div class="balance-display">00:00:00</div>
        
        <div class="study-label">Votre discipline est votre liberté</div>
        <div class="load-track">
            <div class="load-bar" id="study-progress-bar"></div>
        </div>

        <button class="btn btn-primary" id="btn-redeem">Racheter du temps (RFI / Le Monde)</button>
        <button class="btn btn-secondary" id="btn-voyeur">Voir ce que je rate</button>

        <div class="footer">
            <span>Gaspillé: <span id="wasted-time">0</span> min</span>
            <span>CLB9: J-<span id="exam-days">45</span></span>
        </div>

        <button class="panic-link" id="btn-panic">Urgence (Pénalité: -1h)</button>
    `;

  // Logic
  hydrateBlockedUI();
}

function hydrateBlockedUI() {
  if (!blockedShadow) return;

  // Load Data
  chrome.storage.local.get(['stats'], (data) => {
    const today = new Date().toISOString().split('T')[0];
    const allStats = (data.stats || {}) as Record<string, { study: number, distraction: number }>;
    const stats = allStats[today] || { study: 0, distraction: 0 };

    // Wasted
    const wasted = Math.floor(stats.distraction / 60);
    const wastedEl = blockedShadow?.getElementById('wasted-time');
    if (wastedEl) wastedEl.textContent = wasted.toString();

    // Study Progress
    const progressEl = blockedShadow?.getElementById('study-progress-bar');
    const percent = Math.min(100, Math.floor((stats.study / 14400) * 100)); // 4h goal
    if (progressEl) progressEl.style.width = `${percent}%`;
  });

  // Buttons
  const btnRedeem = blockedShadow.getElementById('btn-redeem');
  btnRedeem?.addEventListener('click', () => {
    window.location.href = "https://www.lemonde.fr/";
  });

  const btnVoyeur = blockedShadow.getElementById('btn-voyeur');
  btnVoyeur?.addEventListener('click', () => {
    if (blockedWrapper) {
      // "Unblur" effect logic: temporarily hide the overlay
      blockedWrapper.style.opacity = '0';
      blockedWrapper.style.pointerEvents = 'none';
      setTimeout(() => {
        if (blockedWrapper) {
          blockedWrapper.style.opacity = '1';
          blockedWrapper.style.pointerEvents = 'auto';
        }
      }, 3000);
    }
  });

  const btnPanic = blockedShadow.getElementById('btn-panic');
  btnPanic?.addEventListener('click', () => {
    if (confirm("Confirmer le mode Urgence ? \n\nPénalité: -1h de solde futur.")) {
      alert("Pénalité appliquée. Accès temporaire.");
      // Notify background to unlock temporarily or redirect
      // For simplicity in this demo:
      window.location.href = "https://www.lemonde.fr/";
      // Ideally send message 'APPLY_PENALTY'
    }
  });
}

interface Question {
  text: string;
  options: string[];
  correctIndex: number;
  grammarRule?: string;
  tags?: string[];
}

const quizQuestions: Question[] = [
  // Auxiliaire Avoir vs Être
  { text: "Traduisez : Hier, j'___ (manger) une pomme.", options: ["ai mangé", "suis mangé", "as mangé", "avait mangé"], correctIndex: 0, grammarRule: "Avec 'manger', on utilise l'auxiliaire 'avoir'.", tags: ["#PasséComposé", "#Auxiliaire"] },
  { text: "Traduisez : Elle ___ (partir) à 8h.", options: ["a parti", "est partie", "est parti", "était parti"], correctIndex: 1, grammarRule: "Le verbe 'partir' utilise l'auxiliaire 'être' et s'accorde avec le sujet.", tags: ["#PasséComposé", "#Auxiliaire"] },
  { text: "Traduisez : Nous ___ (finir) nos devoirs.", options: ["sommes finis", "avons fini", "avons finis", "avions fini"], correctIndex: 1, grammarRule: "'Finir' se conjugue avec 'avoir'. Pas d'accord avec le sujet.", tags: ["#PasséComposé", "#Auxiliaire"] },
  { text: "Traduisez : Ils ___ (aller) au cinéma.", options: ["sont allés", "ont allé", "sont allé", "étaient allés"], correctIndex: 0, grammarRule: "'Aller' utilise 'être' et s'accorde (masculin pluriel 's').", tags: ["#PasséComposé", "#Auxiliaire", "#Accord"] },
  { text: "Traduisez : Tu ___ (voir) ce film ?", options: ["as vu", "es vu", "a vu", "avais vu"], correctIndex: 0, grammarRule: "'Voir' se conjugue avec 'avoir'.", tags: ["#PasséComposé", "#Auxiliaire"] },

  // Accord du participe passé (Être)
  { text: "Accordez : Marie est ___ (tomber).", options: ["tombé", "tombée", "tombés", "tombées"], correctIndex: 1, grammarRule: "Accord avec le sujet féminin singulier 'Marie' -> 'ée'.", tags: ["#Accord", "#ParticipePassé"] },
  { text: "Accordez : Mes sœurs sont ___ (venir).", options: ["venu", "venue", "venues", "venus"], correctIndex: 2, grammarRule: "Accord avec le sujet féminin pluriel 'sœurs' -> 'ues'.", tags: ["#Accord", "#ParticipePassé"] },
  { text: "Accordez : Nous (féminin) sommes ___ (rester).", options: ["resté", "restée", "restées", "restés"], correctIndex: 2, grammarRule: "Accord avec le sujet 'Nous' (féminin) -> 'ées'.", tags: ["#Accord", "#ParticipePassé"] },
  { text: "Accordez : Marc est ___ (naître) en 1990.", options: ["né", "née", "nés", "nées"], correctIndex: 0, grammarRule: "Sujet masculin singulier -> 'né'.", tags: ["#Accord", "#ParticipePassé"] },
  { text: "Accordez : Les feuilles sont ___ (tomber).", options: ["tombé", "tombée", "tombées", "tombés"], correctIndex: 2, grammarRule: "Sujet féminin pluriel 'feuilles' -> 'ées'.", tags: ["#Accord", "#ParticipePassé"] },

  // Accord du participe passé (Avoir - COD avant)
  { text: "Accordez : La pomme que j'ai ___ (manger).", options: ["mangé", "mangée", "mangés", "mangées"], correctIndex: 1, grammarRule: "Le COD 'La pomme' est avant le verbe, donc accord (féminin singulier).", tags: ["#Accord", "#COD"] },
  { text: "Accordez : Les livres que tu as ___ (lire).", options: ["lu", "lue", "lus", "lues"], correctIndex: 2, grammarRule: "COD 'Les livres' (masc. pluriel) est avant -> 'lus'.", tags: ["#Accord", "#COD"] },
  { text: "Accordez : Cette lettre, l'as-tu ___ (écrire) ?", options: ["écrit", "écrite", "écrits", "écrites"], correctIndex: 1, grammarRule: "COD 'l'' (cette lettre) est avant -> 'écrite'.", tags: ["#Accord", "#COD"] },
  { text: "Accordez : Quelles fleurs as-tu ___ (choisir) ?", options: ["choisi", "choisie", "choisies", "choisis"], correctIndex: 2, grammarRule: "COD 'Quelles fleurs' est avant -> 'choisies'.", tags: ["#Accord", "#COD"] },
  { text: "Accordez : La robe qu'elle a ___ (acheter).", options: ["acheté", "achetée", "achetés", "achetées"], correctIndex: 1, grammarRule: "COD 'que' (la robe) est avant -> 'achetée'.", tags: ["#Accord", "#COD"] },

  // Participes Passés Irréguliers
  { text: "Conjuguez : J'ai ___ (prendre) mon sac.", options: ["prendu", "pris", "prisse", "prené"], correctIndex: 1, grammarRule: "Participe passé de 'prendre' est 'pris'.", tags: ["#VerbesIrréguliers"] },
  { text: "Conjuguez : Elle a ___ (boire) de l'eau.", options: ["bu", "boire", "buve", "buvait"], correctIndex: 0, grammarRule: "Participe passé de 'boire' est 'bu'.", tags: ["#VerbesIrréguliers"] },
  { text: "Conjuguez : Nous avons ___ (faire) un gâteau.", options: ["faise", "fait", "fais", "faisions"], correctIndex: 1, grammarRule: "Participe passé de 'faire' est 'fait'.", tags: ["#VerbesIrréguliers"] },
  { text: "Conjuguez : Ils ont ___ (écrire) une lettre.", options: ["écrivé", "écrit", "écrites", "écrivis"], correctIndex: 1, grammarRule: "Participe passé de 'écrire' est 'écrit'.", tags: ["#VerbesIrréguliers"] },
  { text: "Conjuguez : Tu as ___ (mettre) la table.", options: ["metté", "mis", "mises", "mettais"], correctIndex: 1, grammarRule: "Participe passé de 'mettre' est 'mis'.", tags: ["#VerbesIrréguliers"] },

  // Négation & Réflexifs
  { text: "Négation : Je ___ (ne pas finir).", options: ["n'ai pas fini", "ne pas ai fini", "ai pas fini", "n'ai fini pas"], correctIndex: 0, grammarRule: "Négation encadre l'auxiliaire: 'ne' + aux + 'pas'.", tags: ["#Négation", "#Structure"] },
  { text: "Réflexif : Elle s'est ___ (laver).", options: ["lavé", "lavée", "laver", "lave"], correctIndex: 1, grammarRule: "Verbe pronominal: accord avec le sujet (généralement).", tags: ["#Réflexifs", "#Accord"] },
  { text: "Négation : Ils ne sont pas ___ (venir).", options: ["venus", "venu", "venues", "venaient"], correctIndex: 0, grammarRule: "Accord avec 'Ils' (masc. pluriel) -> 'venus'.", tags: ["#Négation", "#Accord"] },
  { text: "Réflexif : Nous nous sommes ___ (lever) tôt.", options: ["levé", "levés", "levée", "levions"], correctIndex: 1, grammarRule: "Accord avec 'Nous' (masc. pluriel) -> 'levés'.", tags: ["#Réflexifs", "#Accord"] },
  { text: "Exception : Elles se sont ___ (parler).", options: ["parlé", "parlée", "parlées", "parlaient"], correctIndex: 0, grammarRule: "Exception: 'se parler' ne s'accorde pas (COD indirect).", tags: ["#Réflexifs", "#Exception"] },
];

let globalTimerInterval: any = null;
let currentQuizQuestion: Question | null = null;
// let isLocked = false; // Removed unused variable

function createQuizOverlay() {
  // Ensure exclusive
  if (blockedWrapper) {
    blockedWrapper.remove();
    blockedWrapper = null;
  }

  const host = document.createElement('div');
  host.id = 'focus-francais-overlay-host';
  // High z-index to stay on top
  host.style.position = 'fixed';
  host.style.top = '0';
  host.style.left = '0';
  host.style.width = '100vw';
  host.style.height = '100vh';
  host.style.zIndex = '2147483647';

  overlayShadow = host.attachShadow({ mode: 'open' });
  document.body.appendChild(host);
  overlayWrapper = host;

  // Insert Styles
  const style = document.createElement('style');
  style.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@700&display=swap');
    
    :host {
      font-family: 'Inter', sans-serif;
    }
    
    .backdrop {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      backdrop-filter: blur(15px) grayscale(50%);
      background: rgba(0, 0, 0, 0.6);
      z-index: 1;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .card {
      position: relative;
      background: #F8F9FA;
      width: 500px;
      border-radius: 12px;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
      z-index: 2;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }

    .risk-bar {
      background: #EF4444;
      color: white;
      font-size: 10px;
      font-weight: 700;
      text-align: center;
      padding: 6px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .card-content {
      padding: 32px;
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .timer-section { position: relative; }
    .timer-wrapper {
      position: relative;
      height: 4px;
      background: #E5E7EB;
      border-radius: 2px;
      margin-bottom: 8px;
    }
    .timer-fill {
      height: 100%;
      background: #3B82F6;
      width: 100%;
      border-radius: 2px;
      transition: width 1s linear, background-color 0.3s;
    }
    .timer-value {
      position: absolute;
      top: -24px;
      right: 0;
      font-family: 'JetBrains Mono', monospace;
      font-weight: 700;
      font-size: 14px;
      color: #1A2B48;
    }

    h1 {
      color: #1A2B48;
      font-size: 18px;
      font-weight: 700;
      line-height: 1.4;
      margin: 0;
    }

    .options-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }

    .option-btn {
      background: white;
      border: 1px solid #E5E7EB;
      border-radius: 8px;
      padding: 16px;
      font-size: 14px;
      color: #1A2B48;
      font-weight: 500;
      cursor: pointer;
      display: flex;
      align-items: center;
      transition: all 0.2s;
      box-shadow: 0 1px 2px rgba(0,0,0,0.05);
      user-select: none;
    }
    .option-btn:hover { border-color: #3B82F6; transform: translateY(-1px); }
    .option-btn:disabled { opacity: 0.6; cursor: not-allowed; }

    .key-hint {
      font-family: 'JetBrains Mono', monospace;
      font-size: 10px;
      color: #374151;
      background: #F3F4F6;
      padding: 2px 6px;
      border-radius: 4px;
      margin-right: 8px;
    }

    .feedback-section {
      display: none;
      background: #1F2937;
      border-radius: 8px;
      padding: 16px;
      margin-top: 12px;
      color: #E5E7EB;
      font-size: 13px;
    }

    .diff-line { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; font-family: 'JetBrains Mono', monospace; }
    .diff-wrong { text-decoration: line-through; color: #EF4444; }
    .diff-correct { color: #22C55E; font-weight: 700; }
    .grammar-snippet { border-top: 1px solid #374151; padding-top: 8px; margin-top: 8px; line-height: 1.4; color: #9CA3AF; }
    .cooldown-info { margin-top: 12px; text-align: center; }
    
    #retry-btn {
      background: #374151; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: not-allowed; width: 100%; font-weight: 600;
    }
    #retry-btn.active { background: #3B82F6; cursor: pointer; }

    .shake { animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both; box-shadow: 0 0 15px #EF4444; border: 1px solid #EF4444; }
    @keyframes shake {
      10%, 90% { transform: translate3d(-1px, 0, 0); }
      20%, 80% { transform: translate3d(2px, 0, 0); }
      30%, 50%, 70% { transform: translate3d(-4px, 0, 0); }
      40%, 60% { transform: translate3d(4px, 0, 0); }
    }
  `;
  overlayShadow.appendChild(style);

  // Wrapper
  const backdrop = document.createElement('div');
  backdrop.className = 'backdrop';
  overlayShadow.appendChild(backdrop);

  const card = document.createElement('div');
  card.className = 'card';
  card.id = 'quiz-card';
  backdrop.appendChild(card);

  // Inner HTML
  card.innerHTML = `
    <div class="risk-bar">Pénalité de Solde: -20% en cas d'échec ou temps écoulé</div>
    <div class="card-content">
      <div class="timer-section">
        <div class="timer-value" id="pressure-timer-val">15</div>
        <div class="timer-wrapper">
          <div class="timer-fill" id="pressure-timer-bar"></div>
        </div>
      </div>
      <h1 id="question-text">...</h1>
      <div class="options-grid" id="options-container"></div>
      <div class="feedback-section" id="feedback-section">
        <div class="diff-line">
          <span>❌</span><span class="diff-wrong" id="diff-your-answer">...</span>
        </div>
        <div class="diff-line">
          <span>✅</span><span class="diff-correct" id="diff-correct-answer">...</span>
        </div>
        <div class="grammar-snippet" id="grammar-snippet"></div>
        <div class="cooldown-info">
          <button id="retry-btn" disabled>Attendez <span id="cooldown-val">60</span>s</button>
        </div>
      </div>
    </div>
  `;

  // Hydrate Logic
  loadOverlayQuestion();
  startOverlayTimer();

  // Attach Retry Listener
  const retryBtn = overlayShadow.getElementById('retry-btn') as HTMLButtonElement;
  retryBtn.addEventListener('click', () => {
    if (retryBtn.classList.contains('active')) {
      resetOverlayUI();
      loadOverlayQuestion();
      startOverlayTimer();
    }
  });
}

function loadOverlayQuestion() {
  if (!overlayShadow) return;
  const qText = overlayShadow.getElementById('question-text');
  const optContainer = overlayShadow.getElementById('options-container');

  currentQuizQuestion = quizQuestions[Math.floor(Math.random() * quizQuestions.length)];
  if (!qText || !optContainer || !currentQuizQuestion) return;

  qText.textContent = currentQuizQuestion.text;
  optContainer.innerHTML = '';
  const letters = ['A', 'B', 'C', 'D'];

  currentQuizQuestion.options.forEach((opt, idx) => {
    const btn = document.createElement('div');
    btn.className = 'option-btn';
    btn.innerHTML = `<span class="key-hint">${letters[idx]}</span> ${opt}`;
    btn.addEventListener('click', () => handleOverlayAnswer(idx));
    optContainer.appendChild(btn);
  });
}

function startOverlayTimer() {
  if (!overlayShadow) return;
  const timerBar = overlayShadow.getElementById('pressure-timer-bar');
  const timerVal = overlayShadow.getElementById('pressure-timer-val');
  if (!timerBar || !timerVal) return;

  let timeLeft = 15;
  timerBar.style.width = '100%';
  timerBar.style.backgroundColor = '#3B82F6';
  timerVal.textContent = '15';
  timerVal.style.color = '#1A2B48';

  if (globalTimerInterval) clearInterval(globalTimerInterval);

  globalTimerInterval = setInterval(() => {
    timeLeft--;
    timerVal.textContent = timeLeft.toString();
    const percent = (timeLeft / 15) * 100;
    timerBar.style.width = `${percent}%`;

    if (timeLeft <= 5) {
      timerBar.style.backgroundColor = '#EF4444';
      timerVal.style.color = '#EF4444';
    }

    if (timeLeft <= 0) {
      clearInterval(globalTimerInterval);
      handleOverlayFailure(-1);
    }
  }, 1000);
}

function handleOverlayAnswer(idx: number) {
  if (globalTimerInterval) clearInterval(globalTimerInterval);
  if (!currentQuizQuestion) return;

  if (idx === currentQuizQuestion.correctIndex) {
    // Success!
    // Send pass message to background
    chrome.runtime.sendMessage({ type: 'QUIZ_PASSED', tags: currentQuizQuestion.tags }, () => {
      // Remove overlay
      if (overlayWrapper) {
        overlayWrapper.remove();
        overlayWrapper = null;
      }
    });
  } else {
    handleOverlayFailure(idx);
  }
}

function handleOverlayFailure(idx: number) {
  if (!overlayShadow || !currentQuizQuestion) return;

  // Send fail message to deduct time
  chrome.runtime.sendMessage({ type: 'QUIZ_FAILED', tags: currentQuizQuestion.tags });

  // Shake
  const card = overlayShadow.getElementById('quiz-card');
  if (card) {
    card.classList.add('shake');
    setTimeout(() => card.classList.remove('shake'), 500);
  }

  // Show Feedback
  const fb = overlayShadow.getElementById('feedback-section');
  const diffYour = overlayShadow.getElementById('diff-your-answer');
  const diffCorrect = overlayShadow.getElementById('diff-correct-answer');
  const grammar = overlayShadow.getElementById('grammar-snippet');
  const retryBtn = overlayShadow.getElementById('retry-btn') as HTMLButtonElement;
  const cooldownVal = overlayShadow.getElementById('cooldown-val');
  const optContainer = overlayShadow.getElementById('options-container');

  if (fb && diffYour && diffCorrect && grammar && retryBtn && cooldownVal && optContainer) {
    optContainer.style.pointerEvents = 'none';
    optContainer.style.opacity = '0.5';

    const userAns = idx >= 0 ? currentQuizQuestion.options[idx] : "(Temps Écoulé)";
    diffYour.textContent = userAns;
    diffCorrect.textContent = currentQuizQuestion.options[currentQuizQuestion.correctIndex];
    grammar.innerHTML = currentQuizQuestion.grammarRule ? `<strong>Règle :</strong> ${currentQuizQuestion.grammarRule}` : "Réponse incorrecte.";

    fb.style.display = 'block';

    // Cooldown
    let cd = 60;
    retryBtn.disabled = true;
    retryBtn.classList.remove('active');
    cooldownVal.textContent = cd.toString();

    const cdInterval = setInterval(() => {
      cd--;
      if (cooldownVal) cooldownVal.textContent = cd.toString();
      if (cd <= 0) {
        clearInterval(cdInterval);
        retryBtn.disabled = false;
        retryBtn.classList.add('active');
        retryBtn.textContent = "Tenter à nouveau";
      }
    }, 1000);
  }
}

function resetOverlayUI() {
  if (!overlayShadow) return;
  const fb = overlayShadow.getElementById('feedback-section');
  const optContainer = overlayShadow.getElementById('options-container');
  const retryBtn = overlayShadow.getElementById('retry-btn');

  if (fb) fb.style.display = 'none';
  if (optContainer) {
    optContainer.style.pointerEvents = 'auto';
    optContainer.style.opacity = '1';
  }
  if (retryBtn) {
    retryBtn.innerHTML = `Attendez <span id="cooldown-val">60</span>s`;
  }
}
