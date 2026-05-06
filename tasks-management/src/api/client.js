import { mock } from './mock'

// ─── Mode: use mock when VITE_API_URL is not set ─────────────
// To use real backend: set VITE_API_URL=http://localhost:8000 in .env
const USE_MOCK = !import.meta.env.VITE_API_URL
const BASE     = import.meta.env.VITE_API_URL ?? ''

function getToken() {
  return localStorage.getItem('itms_token')
}

async function request(path, options = {}) {
  const token = getToken()
  const res = await fetch(`${BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers ?? {}),
    },
    ...options,
  })

  if (res.status === 401) {
    localStorage.removeItem('itms_token')
    window.location.reload()
    return
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Request failed' }))
    throw new Error(err.detail ?? 'Request failed')
  }

  if (res.status === 204) return null
  return res.json()
}

// ─── Auth ────────────────────────────────────────────────────
export const authApi = {
  login: async (email, password) => {
    if (USE_MOCK) return mock.login(email, password)
    return request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) })
  },
  me: async () => {
    if (USE_MOCK) return mock.me(getToken())
    return request('/auth/me')
  },
}

// ─── Users ───────────────────────────────────────────────────
export const usersApi = {
  list: () => USE_MOCK
    ? mock.listUsers()
    : request('/users'),

  create: (data) => USE_MOCK
    ? mock.createUser(data)
    : request('/users', { method: 'POST', body: JSON.stringify(data) }),

  update: (id, data) => USE_MOCK
    ? mock.updateUser(id, data)
    : request(`/users/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  remove: (id) => USE_MOCK
    ? mock.removeUser(id)
    : request(`/users/${id}`, { method: 'DELETE' }),

  profile: (data) => USE_MOCK
    ? mock.updateProfile(data, getToken())
    : request('/users/me/profile', { method: 'PATCH', body: JSON.stringify(data) }),
}

// ─── Tasks ───────────────────────────────────────────────────
export const tasksApi = {
  list: (params = {}) => USE_MOCK
    ? mock.listTasks(params)
    : request('/tasks?' + new URLSearchParams(params)),

  create: (data) => USE_MOCK
    ? mock.createTask(data)
    : request('/tasks', { method: 'POST', body: JSON.stringify(data) }),

  update: (id, data) => USE_MOCK
    ? mock.updateTask(id, data)
    : request(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  remove: (id) => USE_MOCK
    ? mock.removeTask(id)
    : request(`/tasks/${id}`, { method: 'DELETE' }),

  progress: (id, data) => USE_MOCK
    ? mock.taskProgress(id, data)
    : request(`/tasks/${id}/progress`, { method: 'PATCH', body: JSON.stringify(data) }),

  delegate: (id, data) => USE_MOCK
    ? mock.delegateTask(id, data)
    : request(`/tasks/${id}/delegate`, { method: 'POST', body: JSON.stringify(data) }),
}

// ─── KPIs ────────────────────────────────────────────────────
export const kpisApi = {
  list: (params = {}) => USE_MOCK
    ? mock.listKpis()
    : request('/kpis?' + new URLSearchParams(params)),

  create: (data) => USE_MOCK
    ? mock.createKpi(data)
    : request('/kpis', { method: 'POST', body: JSON.stringify(data) }),

  update: (id, data) => USE_MOCK
    ? mock.updateKpi(id, data)
    : request(`/kpis/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  remove: (id) => USE_MOCK
    ? mock.removeKpi(id)
    : request(`/kpis/${id}`, { method: 'DELETE' }),

  addValue: (id, data) => USE_MOCK
    ? mock.kpiAddValue(id, data)
    : request(`/kpis/${id}/update`, { method: 'PATCH', body: JSON.stringify(data) }),
}

// ─── Leads ───────────────────────────────────────────────────
export const leadsApi = {
  list: (params = {}) => USE_MOCK
    ? mock.listLeads(params)
    : request('/leads?' + new URLSearchParams(params)),

  create: (data) => USE_MOCK
    ? mock.createLead(data)
    : request('/leads', { method: 'POST', body: JSON.stringify(data) }),

  update: (id, data) => USE_MOCK
    ? mock.updateLead(id, data)
    : request(`/leads/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  remove: (id) => USE_MOCK
    ? mock.removeLead(id)
    : request(`/leads/${id}`, { method: 'DELETE' }),
}

// ─── Activity ────────────────────────────────────────────────
export const activityApi = {
  list: (params = {}) => USE_MOCK
    ? mock.listActivity(params)
    : request('/activity?' + new URLSearchParams(params)),

  mine: (params = {}) => USE_MOCK
    ? mock.mineActivity(getToken(), params)
    : request('/activity/mine?' + new URLSearchParams(params)),
}

// ─── Dashboard ───────────────────────────────────────────────
export const dashboardApi = {
  stats: (params = {}) => USE_MOCK
    ? mock.dashboardStats(params)
    : request('/dashboard/stats?' + new URLSearchParams(params)),

  weekly: (params = {}) => USE_MOCK
    ? mock.dashboardWeekly(params)
    : request('/dashboard/weekly?' + new URLSearchParams(params)),

  leadsBySource: (params = {}) => USE_MOCK
    ? mock.dashboardLeadsBySource(params)
    : request('/dashboard/leads-by-source?' + new URLSearchParams(params)),
}
