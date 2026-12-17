/**
 * Home Lab & Personal Startpage Application Logic
 * home.imdeepmind.com
 */

(function () {
  'use strict';

  const POLL_INTERVAL_MS = 5000;
  const REQUEST_TIMEOUT_MS = 4500;
  const MAX_HISTORY = 24;

  // State
  let healthStates = [];

  // DOM Elements
  const heroUserName = document.getElementById('heroUserName');
  const currentDateEl = document.getElementById('currentDate');
  const healthGrid = document.getElementById('healthGrid');
  const healthSummary = document.getElementById('healthSummary');
  const linksGrid = document.getElementById('linksGrid');

  // 2. Date Update
  function updateDate() {
    if (!currentDateEl) return;
    const now = new Date();
    const options = { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    currentDateEl.textContent = now.toLocaleDateString('en-US', options);
  }

  // 3. Service Health Monitoring
  function formatTime(date) {
    return date.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }

  function formatHost(url) {
    try {
      return new URL(url).host;
    } catch (e) {
      return url;
    }
  }

  function buildHistogramHtml(history) {
    const validLatencies = history
      .filter(entry => entry.up && entry.latency !== null)
      .map(entry => entry.latency);
    const maxLatency = Math.max(100, ...validLatencies);

    let slotsHtml = '';
    for (let i = 0; i < MAX_HISTORY; i++) {
      const entry = history[i];
      if (!entry) {
        slotsHtml += '<span class="hist-slot empty" aria-hidden="true"></span>';
      } else if (entry.up) {
        const heightPct = Math.max(18, Math.min(100, Math.round((entry.latency / maxLatency) * 100)));
        const title = `UP • ${entry.latency} ms • ${formatTime(entry.checkedAt)}`;
        slotsHtml += `<span class="hist-slot up" style="height: ${heightPct}%" title="${escapeHtml(title)}"></span>`;
      } else {
        const title = `DOWN • Unreachable • ${formatTime(entry.checkedAt)}`;
        slotsHtml += `<span class="hist-slot down" style="height: 100%" title="${escapeHtml(title)}"></span>`;
      }
    }
    return slotsHtml;
  }

  function renderHealthCardShells() {
    if (!healthGrid) return;
    if (healthStates.length === 0) {
      healthGrid.innerHTML = `
        <div class="empty-state-card">
          <p>No ping URLs configured yet.</p>
          <a href="settings.html" class="auth-link">Add ping URLs in Settings &rarr;</a>
        </div>
      `;
      return;
    }
    healthGrid.innerHTML = healthStates.map(s => `
      <div class="health-card" data-health-id="${escapeHtml(s.id)}">
        <div class="health-card-top">
          <div class="health-title-group">
            <a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer" class="health-name">${escapeHtml(s.name)}</a>
            <span class="health-host">${escapeHtml(formatHost(s.url))}</span>
          </div>
          <span class="health-status checking" data-role="status">Checking</span>
        </div>
        <div class="health-histogram" data-role="histogram" aria-label="Response time history">
          ${buildHistogramHtml(s.history)}
        </div>
        <div class="health-card-bottom">
          <span class="health-latency" data-role="latency">-- ms</span>
          <span class="health-samples" data-role="samples">0 samples</span>
        </div>
      </div>
    `).join('');
  }

  function updateHealthCardUI(state) {
    if (!healthGrid) return;
    const card = healthGrid.querySelector(`[data-health-id="${CSS.escape(String(state.id))}"]`);
    if (!card) return;

    const statusEl = card.querySelector('[data-role="status"]');
    const histogramEl = card.querySelector('[data-role="histogram"]');
    const latencyEl = card.querySelector('[data-role="latency"]');
    const samplesEl = card.querySelector('[data-role="samples"]');

    if (statusEl) {
      statusEl.className = `health-status ${state.status}`;
      statusEl.textContent = state.status === 'up' ? 'UP' : state.status === 'down' ? 'DOWN' : 'Checking';
    }

    if (histogramEl) {
      histogramEl.innerHTML = buildHistogramHtml(state.history);
    }

    if (latencyEl) {
      if (state.status === 'up' && state.latency !== null) {
        latencyEl.textContent = `${state.latency} ms`;
      } else if (state.status === 'down') {
        latencyEl.textContent = 'Timeout / Down';
      } else {
        latencyEl.textContent = '-- ms';
      }
    }

    if (samplesEl) {
      const count = state.history.length;
      samplesEl.textContent = count === 1 ? '1 sample' : `${count} samples`;
    }
  }

  function updateHealthSummary() {
    if (!healthSummary) return;
    if (healthStates.length === 0) {
      healthSummary.textContent = 'No services configured';
      return;
    }
    const checked = healthStates.filter(s => s.status !== 'checking');
    if (checked.length === 0) {
      healthSummary.textContent = 'Checking... • Polling every 5s';
      return;
    }
    const upCount = healthStates.filter(s => s.status === 'up').length;
    healthSummary.textContent = `${upCount}/${healthStates.length} Up • Polling every 5s`;
  }

  async function checkService(state) {
    if (state.inFlight) return;
    state.inFlight = true;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    const start = performance.now();

    try {
      await fetch(state.url, {
        method: 'GET',
        mode: 'no-cors',
        cache: 'no-store',
        signal: controller.signal
      });

      const latency = Math.max(1, Math.round(performance.now() - start));
      state.status = 'up';
      state.latency = latency;
      state.history.push({ up: true, latency, checkedAt: new Date() });
    } catch (err) {
      state.status = 'down';
      state.latency = null;
      state.history.push({ up: false, latency: null, checkedAt: new Date() });
    } finally {
      clearTimeout(timeoutId);
      if (state.history.length > MAX_HISTORY) {
        state.history.shift();
      }
      state.inFlight = false;
      updateHealthCardUI(state);
      updateHealthSummary();
    }
  }

  function checkAllServices() {
    healthStates.forEach(state => {
      checkService(state);
    });
  }

  // 4. Minimal Links Rendering
  function renderLinks(links) {
    if (!linksGrid) return;
    if (links.length === 0) {
      linksGrid.innerHTML = `
        <div class="empty-state-card">
          <p>No dashboard links configured yet.</p>
          <a href="settings.html" class="auth-link">Add links in Settings &rarr;</a>
        </div>
      `;
      return;
    }
    linksGrid.innerHTML = links.map(s => `
      <div class="link-card">
        <div class="link-card-top">
          <div class="link-card-header">
            <div class="service-badge" style="background-color: ${escapeHtml(s.iconBg || 'var(--ifm-color-primary)')}">
              ${escapeHtml(s.iconText || s.name.slice(0, 2).toUpperCase())}
            </div>
            <h3 class="link-title">${escapeHtml(s.name)}</h3>
          </div>
          <a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer" class="btn-open-icon" title="Open ${escapeHtml(s.name)}" aria-label="Open ${escapeHtml(s.name)}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter">
              <path d="M18 13v6H5V6h6"></path>
              <polyline points="15 3 21 3 21 9"></polyline>
              <line x1="10" y1="14" x2="21" y2="3"></line>
            </svg>
          </a>
        </div>
        <p class="link-desc">${escapeHtml(s.description)}</p>
      </div>
    `).join('');
  }

  // 5. Helper: Escape HTML
  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function renderLoadingState() {
    if (healthSummary) {
      healthSummary.textContent = 'Loading...';
    }
    if (healthGrid) {
      healthGrid.innerHTML = Array.from({ length: 4 }, () => '<div class="skeleton-card skeleton-health"></div>').join('');
    }
    if (linksGrid) {
      linksGrid.innerHTML = Array.from({ length: 6 }, () => '<div class="skeleton-card skeleton-link"></div>').join('');
    }
  }

  // 6. Initialization
  async function init() {
    if (window.HomeLabTheme) {
      window.HomeLabTheme.initTheme();
    }

    updateDate();
    setInterval(updateDate, 30000);
    renderLoadingState();

    const user = await window.HomeLabAPI.fetchCurrentUser();
    if (!user) {
      window.location.href = 'login.html';
      return;
    }

    if (heroUserName) {
      heroUserName.textContent = user.name || 'User';
    }

    try {
      const [pingUrls, cardLinks] = await Promise.all([
        window.HomeLabAPI.fetchPingUrls(),
        window.HomeLabAPI.fetchCardLinks()
      ]);

      healthStates = (pingUrls || []).map(s => ({
        ...s,
        status: 'checking',
        latency: null,
        history: [],
        inFlight: false
      }));

      renderHealthCardShells();
      updateHealthSummary();
      if (healthStates.length > 0) {
        checkAllServices();
        setInterval(checkAllServices, POLL_INTERVAL_MS);
      }

      renderLinks(cardLinks || []);
    } catch (err) {
      console.error('Failed to load Home Lab data:', err);
      if (healthSummary) {
        healthSummary.textContent = 'Failed to load services';
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
