const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

async function fetchJson(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`API error (${response.status}) on ${path}`);
  }

  return response.json();
}

export async function loadPortfolioData() {
  return fetchJson('/api/portfolio');
}

export async function sendContactMessage(payload) {
  return fetchJson('/api/contact', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
