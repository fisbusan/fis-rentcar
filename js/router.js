import { onAuthChange, getUserProfile } from './auth.js';

function getRoot() {
  const depth = (location.pathname.split('/').filter(Boolean).length);
  // pages/ → depth 2, pages/admin/ → depth 3 (with repo name in path on GitHub Pages)
  if (location.pathname.includes('/admin/')) return '../../';
  if (location.pathname.includes('/pages/')) return '../';
  return './';
}

export function requireAuth() {
  return new Promise((resolve) => {
    const unsub = onAuthChange(async (user) => {
      unsub();
      if (!user) {
        location.href = getRoot() + 'pages/login.html';
        return;
      }
      const profile = await getUserProfile(user.uid);
      resolve({ user, profile: profile || { uid: user.uid, email: user.email, role: 'user' } });
    });
  });
}

export function requireAdmin() {
  return new Promise((resolve) => {
    const unsub = onAuthChange(async (user) => {
      unsub();
      if (!user) {
        location.href = getRoot() + 'pages/login.html';
        return;
      }
      const profile = await getUserProfile(user.uid);
      if (!profile || profile.role !== 'admin') {
        location.href = getRoot() + 'pages/dashboard.html';
        return;
      }
      resolve({ user, profile });
    });
  });
}

export function redirectIfLoggedIn() {
  return new Promise((resolve) => {
    const unsub = onAuthChange((user) => {
      unsub();
      if (user) {
        location.href = getRoot() + 'pages/dashboard.html';
        return;
      }
      resolve();
    });
  });
}
