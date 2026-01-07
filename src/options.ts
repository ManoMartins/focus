import './options.css';
import { Settings, Lists } from './utils/types';

let currentSettings: Settings;
let currentLists: Lists;

document.addEventListener('DOMContentLoaded', () => {
  init();

  // Event Listeners
  document.getElementById('save-settings')?.addEventListener('click', saveAll);
  document.getElementById('add-study-site')?.addEventListener('click', () => addSite('study'));
  document.getElementById('add-blacklist-site')?.addEventListener('click', () => addSite('blacklist'));

  // Master Switch
  document.getElementById('master-switch')?.addEventListener('change', (e) => {
    const checked = (e.target as HTMLInputElement).checked;
    const header = document.getElementById('main-header');
    if (checked) {
      header?.classList.add('glow-active');
    } else {
      header?.classList.remove('glow-active');
    }
    onChangeDetected();
  });

  // Inputs Change detection
  document.querySelectorAll('input').forEach(input => {
    input.addEventListener('input', onChangeDetected);
  });

  // Slider Color Logic
  const slider = document.getElementById('ratio-slider') as HTMLInputElement;
  if (slider) {
    slider.addEventListener('input', () => {
      const val = parseInt(slider.value);
      const display = document.getElementById('ratio-val');
      if (display) display.textContent = val.toString();

      // Color Shift Blue -> Gold
      if (val > 10) {
        display?.style.setProperty('color', '#F59E0B');
      } else {
        display?.style.setProperty('color', '#3B82F6');
      }
    });
  }
});

function init() {
  chrome.storage.local.get(['settings', 'lists'], (data) => {
    currentSettings = (data.settings || { daily_limit_distraction: 1800, idle_threshold: 180, bonus_ratio: 6, master_switch: true }) as Settings;
    currentLists = (data.lists || { study: [], blacklist: [] }) as Lists;

    // Populate Form
    populateSettings(currentSettings);
    renderList('study-list', currentLists.study);
    renderList('blacklist-list', currentLists.blacklist);
  });
}

function populateSettings(s: Settings) {
  const limitInput = document.getElementById('distraction-limit') as HTMLInputElement;
  const ratioSlider = document.getElementById('ratio-slider') as HTMLInputElement;
  const ratioVal = document.getElementById('ratio-val');
  const masterSwitch = document.getElementById('master-switch') as HTMLInputElement;
  const fbKey = document.getElementById('firebase-key') as HTMLInputElement;

  if (limitInput) limitInput.value = Math.floor(s.daily_limit_distraction / 60).toString();
  if (ratioSlider) ratioSlider.value = s.bonus_ratio.toString();
  if (ratioVal) ratioVal.textContent = s.bonus_ratio.toString();
  if (masterSwitch) {
    masterSwitch.checked = s.master_switch !== false; // Default true
    if (masterSwitch.checked) document.getElementById('main-header')?.classList.add('glow-active');
  }
  if (fbKey && s.firebase_key) fbKey.value = s.firebase_key;

  const geminiKey = document.getElementById('gemini-key') as HTMLInputElement;
  if (geminiKey && s.gemini_api_key) geminiKey.value = s.gemini_api_key;
}

function renderList(ulId: string, items: string[]) {
  const ul = document.getElementById(ulId);
  if (!ul) return;
  ul.innerHTML = '';

  items.forEach(site => {
    const li = document.createElement('li');
    li.innerHTML = `
            <span>${site}</span>
            <span class="remove-btn">✕</span>
        `;

    li.querySelector('.remove-btn')?.addEventListener('click', () => {
      if (ulId === 'study-list') {
        currentLists.study = currentLists.study.filter(s => s !== site);
      } else {
        currentLists.blacklist = currentLists.blacklist.filter(s => s !== site);
      }
      renderList(ulId, ulId === 'study-list' ? currentLists.study : currentLists.blacklist);
      onChangeDetected();
    });

    ul.appendChild(li);
  });
}

function addSite(type: 'study' | 'blacklist') {
  const inputId = type === 'study' ? 'new-study-site' : 'new-blacklist-site';
  const input = document.getElementById(inputId) as HTMLInputElement;
  const val = input.value.trim();

  if (!val) return;

  let hostname = val;
  try {
    hostname = new URL(val.startsWith('http') ? val : `https://${val}`).hostname;
  } catch {
    // Shake logic
    input.classList.add('shake');
    setTimeout(() => input.classList.remove('shake'), 400);
    return;
  }

  if (type === 'study') {
    if (!currentLists.study.includes(hostname)) currentLists.study.push(hostname);
  } else {
    if (!currentLists.blacklist.includes(hostname)) currentLists.blacklist.push(hostname);
  }

  input.value = '';
  renderList(type === 'study' ? 'study-list' : 'blacklist-list', type === 'study' ? currentLists.study : currentLists.blacklist);
  onChangeDetected();
}

function onChangeDetected() {
  const diff = document.getElementById('diff-indicator');
  if (diff) diff.classList.remove('hidden');
}

function saveAll() {
  const limitInput = document.getElementById('distraction-limit') as HTMLInputElement;
  const ratioSlider = document.getElementById('ratio-slider') as HTMLInputElement;
  const masterSwitch = document.getElementById('master-switch') as HTMLInputElement;
  const fbKey = document.getElementById('firebase-key') as HTMLInputElement;
  const geminiKey = document.getElementById('gemini-key') as HTMLInputElement;

  // Validation
  if (fbKey && fbKey.value && fbKey.value.length < 10) {
    fbKey.classList.add('shake');
    setTimeout(() => fbKey.classList.remove('shake'), 400);
    return;
  }

  const newSettings: Settings = {
    ...currentSettings,
    daily_limit_distraction: parseInt(limitInput.value) * 60,
    idle_threshold: 180, // Keep default for now or add input
    bonus_ratio: parseInt(ratioSlider.value),
    master_switch: masterSwitch.checked,
    firebase_key: fbKey.value,
    gemini_api_key: geminiKey ? geminiKey.value.trim() : undefined
  };

  chrome.storage.local.set({
    settings: newSettings,
    lists: currentLists
  }, () => {
    const diff = document.getElementById('diff-indicator');
    if (diff) diff.classList.add('hidden');

    const btn = document.getElementById('save-settings');
    if (btn) {
      const originalText = btn.textContent;
      btn.textContent = "SAUVEGARDÉ !";
      setTimeout(() => btn.textContent = originalText, 2000);
    }
  });
}

document.getElementById('toggle-gemini-visibility')?.addEventListener('click', () => {
  const input = document.getElementById('gemini-key') as HTMLInputElement;
  if (input) {
    input.type = input.type === 'password' ? 'text' : 'password';
  }
});
