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

async function apiRequest(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const isFormData = options.body instanceof FormData;
  const headers = { ...(options.headers || {}) };

  if (!isFormData && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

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
        : Array.isArray(data.detail)
          ? data.detail.map((e) => e.msg || String(e)).join(', ')
          : `Request failed (${response.status})`;
    const error = new Error(detail);
    error.status = response.status;
    throw error;
  }

  return data;
}

// Aggregate read
export const fetchAllAdminData = async () => {
  const [portfolio, messages, notifications, health] = await Promise.all([
    apiRequest('/api/portfolio'),
    apiRequest('/api/admin/messages'),
    apiRequest('/api/admin/notification-settings'),
    apiRequest('/api/health'),
  ]);
  return { portfolio, messages, notifications, health };
};

// Singleton updates
export const updateProfile = (payload) =>
  apiRequest('/api/admin/profile', { method: 'PUT', body: JSON.stringify(payload) });

export const updateHero = (payload) =>
  apiRequest('/api/admin/hero', { method: 'PUT', body: JSON.stringify(payload) });

export const updateAbout = (payload) =>
  apiRequest('/api/admin/about', { method: 'PUT', body: JSON.stringify(payload) });

export const updateSiteSettings = (payload) =>
  apiRequest('/api/admin/site-settings', { method: 'PUT', body: JSON.stringify(payload) });

export const updateNotificationSettings = (payload) =>
  apiRequest('/api/admin/notification-settings', { method: 'PUT', body: JSON.stringify(payload) });

// Generic CRUD helpers
export const createItem = (resource, payload) =>
  apiRequest(`/api/admin/${resource}`, { method: 'POST', body: JSON.stringify(payload) });

export const updateItem = (resource, id, payload) =>
  apiRequest(`/api/admin/${resource}/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });

export const deleteItem = (resource, id) =>
  apiRequest(`/api/admin/${resource}/${encodeURIComponent(id)}`, { method: 'DELETE' });

// Messages
export const updateMessageStatus = (id, status) =>
  apiRequest(`/api/admin/messages/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });

export const deleteMessage = (id) =>
  apiRequest(`/api/admin/messages/${encodeURIComponent(id)}`, { method: 'DELETE' });

export const sendTestEmail = (recipientEmail) =>
  apiRequest('/api/admin/notifications/test', {
    method: 'POST',
    body: JSON.stringify(recipientEmail ? { recipient_email: recipientEmail } : {}),
  });

// File uploads (profiles | projects | certificates | resumes)
export const uploadAsset = (category, file) => {
  const formData = new FormData();
  formData.append('file', file);
  return apiRequest(`/api/admin/uploads/${category}`, {
    method: 'POST',
    body: formData,
  });
};
