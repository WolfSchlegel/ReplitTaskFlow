const BASE = '/api';

async function request(url, options = {}) {
  const res = await fetch(BASE + url, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (res.status === 401) {
    if (!url.includes('/auth/me')) {
      window.location.href = '/login';
    }
    throw new Error('Unauthorized');
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export const auth = {
  login: (email, password) => request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (name, email, password) => request('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }) }),
  guest: () => request('/auth/guest', { method: 'POST' }),
  me: () => request('/auth/me'),
  logout: () => request('/auth/logout', { method: 'POST' }),
  completeOnboarding: () => request('/auth/complete-onboarding', { method: 'POST' }),
};

export const tasks = {
  list: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request('/tasks' + (qs ? '?' + qs : ''));
  },
  stats: () => request('/tasks/stats'),
  get: (id) => request('/tasks/' + id),
  create: (data) => request('/tasks', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request('/tasks/' + id, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => request('/tasks/' + id, { method: 'DELETE' }),
  duplicate: (id) => request('/tasks/' + id + '/duplicate', { method: 'POST' }),
  archive: (id) => request('/tasks/' + id + '/archive', { method: 'POST' }),
  unarchive: (id) => request('/tasks/' + id + '/unarchive', { method: 'POST' }),
  importDemo: () => request('/tasks/import-demo', { method: 'POST' }),
  bulkAction: (taskIds, action, value) => request('/tasks/bulk-action', { method: 'POST', body: JSON.stringify({ taskIds, action, value }) }),
};

export const categories = {
  list: () => request('/categories'),
  create: (data) => request('/categories', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request('/categories/' + id, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => request('/categories/' + id, { method: 'DELETE' }),
  archive: (id) => request('/categories/' + id + '/archive', { method: 'POST' }),
  markAllDone: (id) => request('/categories/' + id + '/mark-all-done', { method: 'POST' }),
  changeStatus: (id, status) => request('/categories/' + id + '/change-status', { method: 'POST', body: JSON.stringify({ status }) }),
};

export const dashboard = {
  get: () => request('/dashboard'),
};

export const search = {
  query: (params) => {
    const qs = new URLSearchParams(params).toString();
    return request('/search?' + qs);
  },
};
