/**
 * Home Lab - Dedicated User Edit & Delete Pages Controller
 */
document.addEventListener('DOMContentLoaded', async () => {
  'use strict';

  const api = window.HomeLabAPI;
  const theme = window.HomeLabTheme;

  if (theme) theme.initTheme();

  function showAlert(elId, message, type = 'error') {
    const el = document.getElementById(elId);
    if (!el) return;
    el.textContent = message;
    el.className = `auth-alert visible ${type}`;
  }

  function clearAlert(elId) {
    const el = document.getElementById(elId);
    if (!el) return;
    el.textContent = '';
    el.className = 'auth-alert';
  }

  const user = await api.fetchCurrentUser();
  if (!user) {
    window.location.href = 'login.html';
    return;
  }

  // 1. Edit Profile Page
  const editProfileForm = document.getElementById('editProfileForm');
  if (editProfileForm) {
    const emailInput = document.getElementById('profileEmailInput');
    const nameInput = document.getElementById('profileNameInput');
    const imageInput = document.getElementById('profileImageInput');

    if (emailInput) emailInput.value = user.email || '';
    if (nameInput) nameInput.value = user.name || '';
    if (imageInput) imageInput.value = user.image || '';

    editProfileForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearAlert('profileEditAlert');

      const name = nameInput?.value.trim() || '';
      const image = imageInput?.value.trim() || '';
      const btn = document.getElementById('saveProfileBtn');

      if (!name) {
        showAlert('profileEditAlert', 'Name is required.');
        return;
      }

      if (btn) {
        btn.disabled = true;
        btn.textContent = 'Saving...';
      }

      const payload = {
        name,
        image: image || null,
      };
      const res = await api.updateProfile(payload);

      if (btn) {
        btn.disabled = false;
        btn.textContent = 'Save Changes';
      }

      if (!res?.ok) {
        showAlert('profileEditAlert', res?.data?.message || 'Failed to update profile.');
      } else {
        showAlert('profileEditAlert', 'Profile updated successfully!', 'success');
      }
    });
  }

  // 2. Delete Account Page
  const deleteAccountForm = document.getElementById('deleteAccountForm');
  if (deleteAccountForm) {
    const emailEl = document.getElementById('deleteAccountEmail');
    if (emailEl && user.email) {
      emailEl.textContent = user.email;
    }

    deleteAccountForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearAlert('deleteAccountAlert');

      const password = document.getElementById('deletePasswordInput')?.value || '';
      const btn = document.getElementById('confirmDeleteAccountBtn');

      if (!password) {
        showAlert('deleteAccountAlert', 'Please enter your current password.');
        return;
      }

      if (!window.confirm('Are you sure you want to permanently delete your account?')) {
        return;
      }

      if (btn) {
        btn.disabled = true;
        btn.textContent = 'Deleting Account...';
      }

      const res = await api.deleteAccount(password);

      if (!res?.ok) {
        showAlert('deleteAccountAlert', res?.data?.message || 'Failed to delete account.');
        if (btn) {
          btn.disabled = false;
          btn.textContent = 'Permanently Delete Account';
        }
        return;
      }

      window.location.href = 'login.html?deleted=true';
    });
  }
});
