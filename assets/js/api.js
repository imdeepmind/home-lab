/**
 * Home Lab API Client & Session Service
 * Backed by imdeepmind-backend Better Auth and SSP-scoped model endpoints.
 */
window.HomeLabAPI = (() => {
  'use strict';

  const { API_BASE_URL, AUTH_BASE_URL } = window.HomeLabConfig;
  let activeRequests = 0;

  function setGlobalLoader(active) {
    let bar = document.getElementById('api-progress-bar');
    if (!bar) {
      if (!active) return;
      bar = document.createElement('div');
      bar.id = 'api-progress-bar';
      bar.className = 'api-progress-bar';
      document.body.appendChild(bar);
    }
    bar.classList.toggle('active', active);
  }

  function showToast(message, type = 'info') {
    let toast = document.getElementById('app-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'app-toast';
      toast.className = 'app-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.className = `app-toast visible ${type === 'error' ? 'error' : 'info'}`;
    clearTimeout(toast._timeout);
    toast._timeout = setTimeout(() => {
      toast.classList.remove('visible');
    }, 3000);
  }

  async function apiFetch(endpoint, options = {}) {
    const baseUrl = endpoint.startsWith('/auth') ? AUTH_BASE_URL : API_BASE_URL;
    const headers = {
      ...(options.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(options.headers || {}),
    };

    activeRequests += 1;
    setGlobalLoader(true);

    try {
      const response = await fetch(`${baseUrl}${endpoint}`, {
        ...options,
        credentials: 'include',
        headers,
      });

      if (response.status === 401 && !options.public) {
        window.location.href = 'login.html';
        return null;
      }

      const data = await response.json().catch(() => null);
      return { ok: response.ok, status: response.status, data };
    } catch (err) {
      console.error('API Fetch error:', err);
      return { ok: false, status: 0, error: err };
    } finally {
      activeRequests = Math.max(0, activeRequests - 1);
      if (activeRequests === 0) {
        setGlobalLoader(false);
      }
    }
  }

  // --- Auth & User Account ---

  async function fetchCurrentUser(options = {}) {
    const res = await apiFetch('/auth/me', options);
    return res?.ok ? res.data?.data?.user ?? null : null;
  }

  async function updateProfile(payload) {
    return apiFetch('/auth/me', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  }

  async function changePassword(currentPassword, newPassword) {
    return apiFetch('/auth/password/change', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  }

  async function deleteAccount(password) {
    return apiFetch('/auth/me', {
      method: 'DELETE',
      body: JSON.stringify(password ? { password } : {}),
    });
  }

  async function logout() {
    return apiFetch('/auth/logout', {
      method: 'POST',
    });
  }

  // --- Ping URLs ---

  async function fetchAllPaginated(path) {
    const items = [];
    let page = 1;
    let totalPages = 1;
    while (page <= totalPages) {
      const sep = path.includes('?') ? '&' : '?';
      const res = await apiFetch(`${path}${sep}limit=100&page=${page}`);
      if (!res?.ok || !res.data?.data) break;
      const pageItems = res.data.data.data || [];
      items.push(...pageItems);
      totalPages = res.data.data.pagination?.totalPages || 1;
      page++;
    }
    return items;
  }

  async function fetchPingUrls() {
    return fetchAllPaginated('/home_lab_ping_urls/?orderBy=sort_order&orderDir=asc');
  }

  async function createPingUrl(payload) {
    return apiFetch('/home_lab_ping_urls/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async function updatePingUrl(id, payload) {
    return apiFetch(`/home_lab_ping_urls/id/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  }

  async function deletePingUrl(id) {
    return apiFetch(`/home_lab_ping_urls/id/${id}`, {
      method: 'DELETE',
    });
  }

  // --- Card Links ---

  function normalizeCardLink(item) {
    return {
      ...item,
      iconBg: item.icon_bg || item.iconBg || '#d9083c',
      iconText: item.icon_text || item.iconText || '',
    };
  }

  async function fetchCardLinks() {
    const rows = await fetchAllPaginated('/home_lab_card_links/?orderBy=sort_order&orderDir=asc');
    return rows.map(normalizeCardLink);
  }

  async function createCardLink(payload) {
    return apiFetch('/home_lab_card_links/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async function updateCardLink(id, payload) {
    return apiFetch(`/home_lab_card_links/id/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  }

  async function deleteCardLink(id) {
    return apiFetch(`/home_lab_card_links/id/${id}`, {
      method: 'DELETE',
    });
  }

  return {
    showToast,
    apiFetch,
    fetchCurrentUser,
    updateProfile,
    changePassword,
    deleteAccount,
    logout,
    fetchPingUrls,
    createPingUrl,
    updatePingUrl,
    deletePingUrl,
    fetchCardLinks,
    createCardLink,
    updateCardLink,
    deleteCardLink,
  };
})();
