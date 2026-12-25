const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

function readCookie(name) {
  const prefix = `${name}=`;
  const parts = document.cookie.split(';');
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith(prefix)) {
      return decodeURIComponent(trimmed.slice(prefix.length));
    }
  }
  return '';
}

async function authFetch(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    const csrf = readCookie('portfolio_csrf_token');
    if (csrf) {
      headers['X-CSRF-Token'] = csrf;
    }
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    method,
    headers,
    credentials: 'include',
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail =
      typeof data.detail === 'string'
        ? data.detail
        : `Request failed (${response.status})`;
    const error = new Error(detail);
    error.status = response.status;
    throw error;
  }

  return data;
}

export const getAuthStatus = () => authFetch('/api/admin/auth/status');

export const checkAdminSession = () => authFetch('/api/admin/auth/session');

export const setupAdminAccount = (payload) =>
  authFetch('/api/admin/auth/setup', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const loginAdmin = (payload) =>
  authFetch('/api/admin/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const recoverAdminPassword = (payload) =>
  authFetch('/api/admin/auth/recover', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const logoutAdmin = () =>
  authFetch('/api/admin/auth/logout', {
    method: 'POST',
  });
