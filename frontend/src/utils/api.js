import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
})

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.detail || error.message || 'Something went wrong'
    return Promise.reject(new Error(message))
  }
)

// Subjects
export const subjectsApi = {
  getAll: () => api.get('/subjects/'),
  create: (data) => api.post('/subjects/', data),
  update: (id, data) => api.put(`/subjects/${id}`, data),
  delete: (id) => api.delete(`/subjects/${id}`),
}

// Bookmarks
export const bookmarksApi = {
  getAll: (params) => api.get('/bookmarks/', { params }),
  create: (data) => api.post('/bookmarks/', data),
  update: (id, data) => api.put(`/bookmarks/${id}`, data),
  delete: (id) => api.delete(`/bookmarks/${id}`),
  getTags: () => api.get('/bookmarks/tags/all'),
}

// Sessions
export const sessionsApi = {
  getAll: (params) => api.get('/sessions/', { params }),
  create: (data) => api.post('/sessions/', data),
  getToday: () => api.get('/sessions/today'),
  getWeekly: () => api.get('/sessions/weekly'),
}

// Files
export const filesApi = {
  getAll: (params) => api.get('/files/', { params }),
  upload: (formData) => api.post('/files/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  delete: (id) => api.delete(`/files/${id}`),
  getDownloadUrl: (id) => `/api/files/download/${id}`,
}

// Stats
export const statsApi = {
  getOverview: () => api.get('/stats/overview'),
  getSubjectBreakdown: () => api.get('/stats/subject-breakdown'),
}

export default api
