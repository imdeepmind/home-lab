/**
 * Home Lab - Settings Page Controller
 */
(function () {
  'use strict';

  const api = window.HomeLabAPI;
  const theme = window.HomeLabTheme;

  let pingUrls = [];
  let cardLinks = [];

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function showInlineAlert(elId, message, type = 'error') {
    const el = document.getElementById(elId);
    if (!el) return;
    el.textContent = message;
    el.className = `auth-alert visible ${type}`;
  }

  function clearInlineAlert(elId) {
    const el = document.getElementById(elId);
    if (!el) return;
    el.textContent = '';
    el.className = 'auth-alert';
  }

  // --- Theme ---
  function updateThemeButtonLabel() {
    const label = document.getElementById('settingsThemeLabel');
    if (label && theme) {
      label.textContent = theme.isDark() ? 'Switch to Light Mode' : 'Switch to Dark Mode';
    }
  }

  // --- Account ---
  function renderAccount(user) {
    const nameEl = document.getElementById('accountName');
    const emailEl = document.getElementById('accountEmail');
    const idEl = document.getElementById('accountUserId');
    const statusEl = document.getElementById('accountStatus');

    if (nameEl) nameEl.textContent = user.name || '-';
    if (emailEl) emailEl.textContent = user.email || '-';
    if (idEl) idEl.textContent = user.id ? String(user.id) : '-';
    if (statusEl) {
      const verified = user.emailVerified ?? user.verified ?? true;
      statusEl.textContent = verified ? 'Verified' : 'Unverified';
      statusEl.className = `profile-badge ${verified ? 'verified' : 'unverified'}`;
    }
  }

  // --- Ping URLs ---
  function renderPingList() {
    const listEl = document.getElementById('pingList');
    if (!listEl) return;

    if (pingUrls.length === 0) {
      listEl.innerHTML = '<div class="settings-empty">No ping URLs added yet. Click "+ Add Ping URL" to add one.</div>';
      return;
    }

    listEl.innerHTML = pingUrls
      .map(item => `
        <div class="settings-item">
          <div class="settings-item-info">
            <div class="settings-item-title">${escapeHtml(item.name)}</div>
            <div class="settings-item-sub">${escapeHtml(item.url)} &bull; Order: ${escapeHtml(String(item.sort_order ?? 0))}</div>
          </div>
          <div class="settings-item-actions">
            <button type="button" class="btn-secondary btn-sm" data-action="edit-ping" data-id="${escapeHtml(String(item.id))}">Edit</button>
            <button type="button" class="btn-danger btn-sm" data-action="delete-ping" data-id="${escapeHtml(String(item.id))}">Delete</button>
          </div>
        </div>
      `)
      .join('');
  }

  function openPingModal(item = null) {
    clearInlineAlert('pingModalAlert');
    const overlay = document.getElementById('pingModalOverlay');
    const titleEl = document.getElementById('pingModalTitle');
    const idEl = document.getElementById('pingEditId');
    const nameEl = document.getElementById('pingName');
    const urlEl = document.getElementById('pingUrl');
    const sortEl = document.getElementById('pingSortOrder');

    if (titleEl) titleEl.textContent = item ? 'Edit Ping URL' : 'Add Ping URL';
    if (idEl) idEl.value = item ? String(item.id) : '';
    if (nameEl) nameEl.value = item ? item.name : '';
    if (urlEl) urlEl.value = item ? item.url : '';
    if (sortEl) sortEl.value = item ? String(item.sort_order ?? 0) : '0';

    if (overlay) {
      overlay.classList.add('active');
      overlay.setAttribute('aria-hidden', 'false');
    }
    if (nameEl) nameEl.focus();
  }

  function closePingModal() {
    const overlay = document.getElementById('pingModalOverlay');
    if (overlay) {
      overlay.classList.remove('active');
      overlay.setAttribute('aria-hidden', 'true');
    }
  }

  // --- Card Links ---
  function renderLinkList() {
    const listEl = document.getElementById('linkList');
    if (!listEl) return;

    if (cardLinks.length === 0) {
      listEl.innerHTML = '<div class="settings-empty">No dashboard links added yet. Click "+ Add Link" to add one.</div>';
      return;
    }

    listEl.innerHTML = cardLinks
      .map(item => `
        <div class="settings-item">
          <div class="settings-item-left">
            <div class="service-badge" style="background-color: ${escapeHtml(item.iconBg || '#d9083c')}">
              ${escapeHtml(item.iconText || item.name.slice(0, 2).toUpperCase())}
            </div>
            <div class="settings-item-info">
              <div class="settings-item-title">${escapeHtml(item.name)}</div>
              <div class="settings-item-sub">${escapeHtml(item.url)} &bull; Order: ${escapeHtml(String(item.sort_order ?? 0))}</div>
            </div>
          </div>
          <div class="settings-item-actions">
            <button type="button" class="btn-secondary btn-sm" data-action="edit-link" data-id="${escapeHtml(String(item.id))}">Edit</button>
            <button type="button" class="btn-danger btn-sm" data-action="delete-link" data-id="${escapeHtml(String(item.id))}">Delete</button>
          </div>
        </div>
      `)
      .join('');
  }

  function openLinkModal(item = null) {
    clearInlineAlert('linkModalAlert');
    const overlay = document.getElementById('linkModalOverlay');
    const titleEl = document.getElementById('linkModalTitle');
    const idEl = document.getElementById('linkEditId');
    const nameEl = document.getElementById('linkName');
    const urlEl = document.getElementById('linkUrl');
    const descEl = document.getElementById('linkDescription');
    const bgEl = document.getElementById('linkIconBg');
    const textEl = document.getElementById('linkIconText');
    const sortEl = document.getElementById('linkSortOrder');

    if (titleEl) titleEl.textContent = item ? 'Edit Dashboard Link' : 'Add Dashboard Link';
    if (idEl) idEl.value = item ? String(item.id) : '';
    if (nameEl) nameEl.value = item ? item.name : '';
    if (urlEl) urlEl.value = item ? item.url : '';
    if (descEl) descEl.value = item ? item.description || '' : '';
    if (bgEl) bgEl.value = item ? item.iconBg || '#d9083c' : '#d9083c';
    if (textEl) textEl.value = item ? item.iconText || '' : '';
    if (sortEl) sortEl.value = item ? String(item.sort_order ?? 0) : '0';

    if (overlay) {
      overlay.classList.add('active');
      overlay.setAttribute('aria-hidden', 'false');
    }
    if (nameEl) nameEl.focus();
  }

  function closeLinkModal() {
    const overlay = document.getElementById('linkModalOverlay');
    if (overlay) {
      overlay.classList.remove('active');
      overlay.setAttribute('aria-hidden', 'true');
    }
  }

  async function refreshData() {
    const pingListEl = document.getElementById('pingList');
    const linkListEl = document.getElementById('linkList');
    if (pingListEl) {
      pingListEl.innerHTML = '<div class="settings-empty"><span class="loader-spinner"></span> Loading ping URLs...</div>';
    }
    if (linkListEl) {
      linkListEl.innerHTML = '<div class="settings-empty"><span class="loader-spinner"></span> Loading dashboard links...</div>';
    }

    const [pings, links] = await Promise.all([
      api.fetchPingUrls(),
      api.fetchCardLinks(),
    ]);
    pingUrls = pings || [];
    cardLinks = links || [];
    renderPingList();
    renderLinkList();
  }

  async function init() {
    if (theme) theme.initTheme();
    updateThemeButtonLabel();

    const user = await api.fetchCurrentUser();
    if (!user) {
      window.location.href = 'login.html';
      return;
    }
    renderAccount(user);
    await refreshData();

    // Theme button
    document.getElementById('settingsThemeToggle')?.addEventListener('click', () => {
      if (theme) {
        theme.toggleTheme();
        updateThemeButtonLabel();
      }
    });

    // Ping Modal bindings
    document.getElementById('addPingBtn')?.addEventListener('click', () => openPingModal(null));
    document.getElementById('pingModalClose')?.addEventListener('click', closePingModal);
    document.getElementById('pingModalCancel')?.addEventListener('click', closePingModal);
    document.getElementById('pingModalOverlay')?.addEventListener('click', (e) => {
      if (e.target.id === 'pingModalOverlay') closePingModal();
    });

    document.getElementById('pingModalForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearInlineAlert('pingModalAlert');

      const editId = document.getElementById('pingEditId')?.value;
      const name = document.getElementById('pingName')?.value.trim() || '';
      const url = document.getElementById('pingUrl')?.value.trim() || '';
      const sortOrder = Number(document.getElementById('pingSortOrder')?.value || 0);
      const submitBtn = document.getElementById('pingModalSubmit');

      if (!name || !url) {
        showInlineAlert('pingModalAlert', 'Name and URL are required.');
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Saving...';
      }

      const payload = { name, url, sort_order: Number.isFinite(sortOrder) ? sortOrder : 0 };
      const res = editId
        ? await api.updatePingUrl(editId, payload)
        : await api.createPingUrl(payload);

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Save';
      }

      if (!res?.ok) {
        showInlineAlert('pingModalAlert', res?.data?.message || 'Failed to save ping URL.');
        return;
      }

      closePingModal();
      api.showToast(editId ? 'Ping URL updated' : 'Ping URL added');
      await refreshData();
    });

    // Link Modal bindings
    document.getElementById('addLinkBtn')?.addEventListener('click', () => openLinkModal(null));
    document.getElementById('linkModalClose')?.addEventListener('click', closeLinkModal);
    document.getElementById('linkModalCancel')?.addEventListener('click', closeLinkModal);
    document.getElementById('linkModalOverlay')?.addEventListener('click', (e) => {
      if (e.target.id === 'linkModalOverlay') closeLinkModal();
    });

    document.getElementById('linkModalForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearInlineAlert('linkModalAlert');

      const editId = document.getElementById('linkEditId')?.value;
      const name = document.getElementById('linkName')?.value.trim() || '';
      const url = document.getElementById('linkUrl')?.value.trim() || '';
      const description = document.getElementById('linkDescription')?.value.trim() || '';
      const iconBg = document.getElementById('linkIconBg')?.value.trim() || '#d9083c';
      const iconText = document.getElementById('linkIconText')?.value.trim() || '';
      const sortOrder = Number(document.getElementById('linkSortOrder')?.value || 0);
      const submitBtn = document.getElementById('linkModalSubmit');

      if (!name || !url) {
        showInlineAlert('linkModalAlert', 'Name and URL are required.');
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Saving...';
      }

      const payload = {
        name,
        url,
        description,
        icon_bg: iconBg,
        icon_text: iconText,
        sort_order: Number.isFinite(sortOrder) ? sortOrder : 0,
      };

      const res = editId
        ? await api.updateCardLink(editId, payload)
        : await api.createCardLink(payload);

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Save';
      }

      if (!res?.ok) {
        showInlineAlert('linkModalAlert', res?.data?.message || 'Failed to save link.');
        return;
      }

      closeLinkModal();
      api.showToast(editId ? 'Link updated' : 'Link added');
      await refreshData();
    });

    // List row actions (delegated)
    document.getElementById('pingList')?.addEventListener('click', async (e) => {
      const btn = e.target.closest('button[data-action]');
      if (!btn) return;
      const id = btn.dataset.id;
      if (btn.dataset.action === 'edit-ping') {
        const item = pingUrls.find(p => String(p.id) === String(id));
        if (item) openPingModal(item);
      } else if (btn.dataset.action === 'delete-ping') {
        if (!window.confirm('Delete this ping URL?')) return;
        btn.disabled = true;
        btn.textContent = 'Deleting...';
        const res = await api.deletePingUrl(id);
        if (res?.ok) {
          api.showToast('Ping URL deleted');
          await refreshData();
        } else {
          btn.disabled = false;
          btn.textContent = 'Delete';
          api.showToast(res?.data?.message || 'Failed to delete ping URL', 'error');
        }
      }
    });

    document.getElementById('linkList')?.addEventListener('click', async (e) => {
      const btn = e.target.closest('button[data-action]');
      if (!btn) return;
      const id = btn.dataset.id;
      if (btn.dataset.action === 'edit-link') {
        const item = cardLinks.find(l => String(l.id) === String(id));
        if (item) openLinkModal(item);
      } else if (btn.dataset.action === 'delete-link') {
        if (!window.confirm('Delete this dashboard link?')) return;
        btn.disabled = true;
        btn.textContent = 'Deleting...';
        const res = await api.deleteCardLink(id);
        if (res?.ok) {
          api.showToast('Link deleted');
          await refreshData();
        } else {
          btn.disabled = false;
          btn.textContent = 'Delete';
          api.showToast(res?.data?.message || 'Failed to delete link', 'error');
        }
      }
    });

    // Change Password
    document.getElementById('changePasswordForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearInlineAlert('passwordAlert');

      const currentPass = document.getElementById('currentPassword')?.value || '';
      const newPass = document.getElementById('newPassword')?.value || '';
      const confirmPass = document.getElementById('confirmNewPassword')?.value || '';
      const btn = document.getElementById('changePasswordBtn');

      if (!currentPass || !newPass || !confirmPass) {
        showInlineAlert('passwordAlert', 'Please fill in all password fields.');
        return;
      }
      if (newPass.length < 8) {
        showInlineAlert('passwordAlert', 'New password must be at least 8 characters.');
        return;
      }
      if (newPass !== confirmPass) {
        showInlineAlert('passwordAlert', 'New passwords do not match.');
        return;
      }

      if (btn) {
        btn.disabled = true;
        btn.textContent = 'Updating...';
      }

      const res = await api.changePassword(currentPass, newPass);

      if (btn) {
        btn.disabled = false;
        btn.textContent = 'Update Password';
      }

      if (!res?.ok) {
        showInlineAlert('passwordAlert', res?.data?.message || 'Failed to update password.');
      } else {
        showInlineAlert('passwordAlert', 'Password updated successfully!', 'success');
        e.target.reset();
      }
    });

    // Sign Out
    document.getElementById('logoutBtn')?.addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      if (btn) {
        btn.disabled = true;
        btn.textContent = 'Signing Out...';
      }
      await api.logout();
      window.location.href = 'login.html';
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
