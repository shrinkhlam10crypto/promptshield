const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body.detail) message = body.detail;
    } catch {
      // ignore non-json error bodies
    }
    throw new Error(message);
  }

  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    return res.json();
  }
  return res.text();
}

export const api = {
  health: () => request('/health'),
  scanPrompt: (payload) =>
    request('/scan', { method: 'POST', body: JSON.stringify(payload) }),
  maskPrivacy: (text) =>
    request('/privacy/mask', { method: 'POST', body: JSON.stringify({ text }) }),
  listBenchmarkCases: (category = 'ALL') =>
    request(`/benchmark/cases?category=${encodeURIComponent(category)}`),
  runBenchmark: (category = 'ALL') =>
    request(`/benchmark/run?category=${encodeURIComponent(category)}`, { method: 'POST' }),
  runSingleBenchmark: (testId) =>
    request(`/benchmark/run/${encodeURIComponent(testId)}`, { method: 'POST' }),
  getLatestBenchmark: () => request('/benchmark/latest'),
  exportBenchmarkUrl: (format) => `${API_BASE}/benchmark/export?format=${format}`,
  getHistory: (decision = 'ALL') =>
    request(`/history?decision=${encodeURIComponent(decision)}`),
  clearHistory: () => request('/history', { method: 'DELETE' }),
  getAnalytics: () => request('/analytics'),
  getSettings: () => request('/settings'),
  updateSettings: (config) =>
    request('/settings', { method: 'PUT', body: JSON.stringify(config) }),
  populateDemo: () => request('/demo/populate', { method: 'POST' }),
};
