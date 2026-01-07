import { storage } from './utils/storage';
import { SessionLog } from './utils/types';
import Chart from 'chart.js/auto';

async function initDashboard() {
  const data = await storage.get();
  const history = data.history || [];
  const stats = data.stats || {};
  const today = new Date().toLocaleDateString('en-CA');
  const todayStats = stats[today] || { study: 0, distraction: 0 };
  const settings = data.settings || { daily_limit_distraction: 1800 };

  // 1. Update Header Date
  document.getElementById('current-date')!.textContent = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  // 2. KPIS
  const studyHours = Math.floor(todayStats.study / 3600);
  const studyMins = Math.floor((todayStats.study % 3600) / 60);
  document.getElementById('kpi-study')!.textContent = `${studyHours}h ${studyMins}m`;

  const distHours = Math.floor(todayStats.distraction / 3600);
  const distMins = Math.floor((todayStats.distraction % 3600) / 60);
  document.getElementById('kpi-distraction')!.textContent = `${distHours}h ${distMins}m`;

  const limitMins = Math.floor(settings.daily_limit_distraction / 60);
  document.getElementById('kpi-limit')!.textContent = limitMins.toString();

  const totalTime = todayStats.study + todayStats.distraction;
  const focusScore = totalTime > 0 ? Math.round((todayStats.study / totalTime) * 100) : 0;
  document.getElementById('kpi-score')!.textContent = `${focusScore}%`;

  // 3. Process History for Charts
  // Filter for last 24h
  const now = Date.now();
  const oneDayAgo = now - (24 * 60 * 60 * 1000);
  const recentHistory = history.filter(h => h.startTime >= oneDayAgo);

  // Aggregation: Hourly Activity
  const hourlyActivity = new Array(24).fill(0);
  recentHistory.forEach(h => {
    const date = new Date(h.startTime);
    const hour = date.getHours();
    hourlyActivity[hour] += h.duration; // seconds
  });
  const hourlyMinutes = hourlyActivity.map(s => Math.round(s / 60));

  // Aggregation: Top Sites
  const siteMap: Record<string, { duration: number, category: string }> = {};
  recentHistory.forEach(h => {
    if (!siteMap[h.hostname]) {
      siteMap[h.hostname] = { duration: 0, category: h.categoryId };
    }
    siteMap[h.hostname].duration += h.duration;
  });

  const sortedSites = Object.entries(siteMap).sort((a, b) => b[1].duration - a[1].duration);
  const topStudy = sortedSites.filter(s => s[1].category === 'study').slice(0, 5);
  console.log({ sortedSites })
  const topDistraction = sortedSites.filter(s => s[1].category === 'distraction').slice(0, 5);

  // 4. Render Charts

  // HOURLY CHART
  const ctxHourly = document.getElementById('hourlyChart') as HTMLCanvasElement;
  new Chart(ctxHourly, {
    type: 'bar',
    data: {
      labels: Array.from({ length: 24 }, (_, i) => `${i}h`),
      datasets: [{
        label: 'Minutes Actifs',
        data: hourlyMinutes,
        backgroundColor: '#3B82F6',
        borderRadius: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        y: { beginAtZero: true, title: { display: true, text: 'Minutes' } }
      }
    }
  });

  // PIE CHART
  const ctxPie = document.getElementById('pieChart') as HTMLCanvasElement;
  new Chart(ctxPie, {
    type: 'doughnut',
    data: {
      labels: ['Étude', 'Distraction'],
      datasets: [{
        data: [
          recentHistory.filter(h => h.categoryId === 'study').reduce((a, b) => a + b.duration, 0),
          recentHistory.filter(h => h.categoryId === 'distraction').reduce((a, b) => a + b.duration, 0)
        ],
        backgroundColor: ['#1A2B48', '#EF4444'],
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '70%'
    }
  });

  // 5. Render Lists
  renderList('top-study-list', topStudy);
  renderList('top-distraction-list', topDistraction);

  // 6. Advanced Analytics (CLB9)
  const analytics = data.analytics || {
    translationClicks: 0, wordsRead: 0,
    languageExposure: { fr: 0, pt: 0, en: 0, other: 0 },
    balanceHistory: [], grammarStats: {}
  };

  // IRT (Indice de Résistance à la Traduction)
  const irt = analytics.wordsRead > 0
    ? ((analytics.translationClicks / analytics.wordsRead) * 1000).toFixed(2)
    : "0.0";
  document.getElementById('kpi-irt')!.textContent = irt;

  // DED Chart (Densité d'Exposition)
  const totalWords = analytics.wordsRead || 1;
  const exp = analytics.languageExposure;
  const ctxDed = document.getElementById('dedChart') as HTMLCanvasElement;
  new Chart(ctxDed, {
    type: 'bar',
    data: {
      labels: ['Français', 'Portugais', 'Anglais', 'Autre'],
      datasets: [{
        label: '% Mots Lus',
        data: [
          (exp.fr / totalWords) * 100,
          (exp.pt / totalWords) * 100,
          (exp.en / totalWords) * 100,
          (exp.other / totalWords) * 100
        ],
        backgroundColor: ['#1A2B48', '#EF4444', '#3B82F6', '#9CA3AF'],
        borderRadius: 4
      }]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: { x: { max: 100, title: { display: true, text: '%' } } }
    }
  });

  // Volatility Chart
  const ctxVol = document.getElementById('volatilityChart') as HTMLCanvasElement;
  const historyData = analytics.balanceHistory.map(h => ({ x: h.date, y: Math.round(h.balance / 60) }));

  new Chart(ctxVol, {
    type: 'line',
    data: {
      labels: historyData.map(h => new Date(h.x).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })),
      datasets: [{
        label: 'Solde (min)',
        data: historyData.map(h => h.y),
        borderColor: '#1A2B48',
        backgroundColor: 'rgba(26, 43, 72, 0.1)',
        fill: true,
        tension: 0.4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: { title: { display: true, text: 'Minutes' } }
      }
    }
  });
  // Heatmap Rendering
  const heatmapContainer = document.getElementById('grammar-heatmap');
  if (heatmapContainer) {
    const stats = analytics.grammarStats || {};
    if (Object.keys(stats).length === 0) {
      heatmapContainer.innerHTML = `<span style="color: var(--text-light); font-size: 13px;">Aucune donnée de quiz.</span>`;
    } else {
      heatmapContainer.innerHTML = Object.entries(stats).map(([tag, data]) => {
        const rate = data.total > 0 ? (data.correct / data.total) : 0;
        // Color scale: Red (0) -> Green (1)
        // Simple distinct classes or inline styles
        let color = '#EF4444'; // Red
        if (rate > 0.8) color = '#10B981'; // Green
        else if (rate > 0.5) color = '#F59E0B'; // Orange

        return `
          <div style="background: ${color}20; border: 1px solid ${color}; color: ${color}; border-radius: 6px; padding: 8px 12px; font-size: 13px; font-weight: 600; font-family: 'JetBrains Mono', monospace;">
            ${tag} ${(rate * 100).toFixed(0)}%
          </div>
        `;
      }).join('');
    }
  }

  // 7. Render Full History
  renderHistoryTable(history);
}

// History Pagination State
let currentPage = 1;
const ITEMS_PER_PAGE = 50;
let historyData: SessionLog[] = [];

function renderHistoryTable(history: SessionLog[]) {
  // Sort descending (newest first)
  historyData = history.sort((a, b) => b.startTime - a.startTime);

  updateTable();

  // Event Listeners
  document.getElementById('prev-page')?.addEventListener('click', () => {
    if (currentPage > 1) {
      currentPage--;
      updateTable();
    }
  });

  document.getElementById('next-page')?.addEventListener('click', () => {
    const maxPage = Math.ceil(historyData.length / ITEMS_PER_PAGE);
    if (currentPage < maxPage) {
      currentPage++;
      updateTable();
    }
  });
}

function updateTable() {
  const tbody = document.getElementById('history-table-body');
  const pageInfo = document.getElementById('page-info');
  const prevBtn = document.getElementById('prev-page') as HTMLButtonElement;
  const nextBtn = document.getElementById('next-page') as HTMLButtonElement;

  if (!tbody) return;

  const start = (currentPage - 1) * ITEMS_PER_PAGE;
  const end = start + ITEMS_PER_PAGE;
  const pageItems = historyData.slice(start, end);
  const maxPage = Math.ceil(historyData.length / ITEMS_PER_PAGE) || 1;

  tbody.innerHTML = pageItems.map(item => {
    const date = new Date(item.startTime).toLocaleString('fr-FR');
    const mins = Math.floor(item.duration / 60);
    const secs = item.duration % 60;
    const durationStr = `${mins}m ${secs}s`;

    // Badge Class
    let badgeClass = 'badge-neutral';
    let label = 'Neutre';
    if (item.categoryId === 'study') { badgeClass = 'badge-study'; label = 'Étude'; }
    else if (item.categoryId === 'distraction') { badgeClass = 'badge-distraction'; label = 'Distraction'; }

    return `
      <tr>
        <td>${date}</td>
        <td><a href="https://${item.hostname}" target="_blank" style="color:inherit; text-decoration:none: hover:underline;">${item.hostname}</a></td>
        <td style="font-family:'JetBrains Mono', monospace">${durationStr}</td>
        <td><span class="badge ${badgeClass}">${label}</span></td>
      </tr>
    `;
  }).join('');

  if (pageInfo) pageInfo.textContent = `Page ${currentPage} sur ${maxPage}`;
  if (prevBtn) prevBtn.disabled = currentPage === 1;
  if (nextBtn) nextBtn.disabled = currentPage === maxPage;
}

function renderList(elementId: string, items: [string, { duration: number, category: string }][]) {
  const container = document.getElementById(elementId);
  if (!container) return;

  if (items.length === 0) {
    container.innerHTML = `<div style="padding: 24px; text-align: center; color: var(--text-light); font-size: 13px;">Aucune donnée enregistrée</div>`;
    return;
  }

  // Calculate max for progress bar
  const maxDuration = items.length > 0 ? items[0][1].duration : 1;

  container.innerHTML = items.map(([host, data]) => {
    const mins = Math.ceil(data.duration / 60);
    const percent = Math.min(100, (data.duration / maxDuration) * 100);
    const color = data.category === 'study' ? '#1A2B48' : '#EF4444';
    const favUrl = `https://www.google.com/s2/favicons?domain=${host}&sz=64`;

    return `
      <div class="site-item">
        <div class="site-info">
            <img src="${favUrl}" class="site-favicon" />
            <span class="site-name">${host}</span>
        </div>
        <div style="display:flex; align-items:center; gap:12px;">
            <div class="progress-track">
                <div class="progress-fill" style="width: ${percent}%; background: ${color}"></div>
            </div>
            <span class="site-time">${mins}m</span>
        </div>
      </div>
    `;
  }).join('');
}

document.addEventListener('DOMContentLoaded', initDashboard);
