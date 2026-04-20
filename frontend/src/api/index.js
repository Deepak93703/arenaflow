import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
  withCredentials: true,
})

// Attach Bearer token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Global error handling
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

/* ── Auth ─────────────────────────────────────────────────── */
export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login:    (data) => api.post('/auth/login', data),
  logout:   ()     => api.post('/auth/logout'),
  me:       ()     => api.get('/me'),
}

/* ── Events ───────────────────────────────────────────────── */
export const eventsApi = {
  list:     ()     => api.get('/events'),
  get:      (id)   => api.get(`/events/${id}`),
  schedule: (id)   => api.get(`/events/${id}/schedule`),
}

/* ── Crowd ────────────────────────────────────────────────── */
export const crowdApi = {
  heatmap: ()       => api.get('/crowd/heatmap'),
  routes:  (zoneId) => api.get('/crowd/routes', { params: { zone_id: zoneId } }),
}

/* ── Queues ───────────────────────────────────────────────── */
export const queuesApi = {
  list:     ()       => api.get('/queues'),
  myToken:  ()       => api.get('/queues/my-token'),
  join:     (zoneId) => api.post(`/queues/${zoneId}/join`),
  leave:    (id)     => api.delete(`/queues/${id}/leave`),
}

/* ── Notifications ────────────────────────────────────────── */
export const notificationsApi = {
  list:    ()   => api.get('/notifications'),
  markRead:(id) => api.patch(`/notifications/${id}/read`),
  markAll: ()   => api.patch('/notifications/read-all'),
}

/* ── Admin ────────────────────────────────────────────────── */
export const adminApi = {
  dashboard:   ()     => api.get('/admin/dashboard'),
  sendAlert:   (data) => api.post('/admin/alerts', data),
  zones:       ()     => api.get('/admin/zones'),
  updateCrowd: (id, data) => api.patch(`/admin/zones/${id}/crowd`, data),
  closeQueue:  (id)   => api.patch(`/admin/queues/${id}/close`),
  allQueues:   ()     => api.get('/admin/queues'),
}

export default api
