import axios from 'axios'

const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL}/api`,
  headers: { 'Content-Type': 'application/json' }
})

// Attach token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// ─── Auth ─────────────────────────────────
export const authApi = {
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updatePreferences: (data) => api.put('/auth/preferences', data),
  updateProfile: (data) => api.put('/auth/profile', data)
}

// ─── Notes ────────────────────────────────
export const notesApi = {
  getAll: (params) => api.get('/notes', { params }),
  getOne: (id) => api.get(`/notes/${id}`),
  getShared: (token) => api.get(`/notes/shared/${token}`),
  create: (data) => api.post('/notes', data),
  update: (id, data) => api.put(`/notes/${id}`, data),
  delete: (id) => api.delete(`/notes/${id}`),
  toggleShare: (id) => api.post(`/notes/${id}/share`),
  getAllTags: () => api.get('/notes/tags/all')
}

// ─── Folders ──────────────────────────────
export const foldersApi = {
  getAll: () => api.get('/folders'),
  create: (data) => api.post('/folders', data),
  update: (id, data) => api.put(`/folders/${id}`, data),
  delete: (id) => api.delete(`/folders/${id}`)
}

// ─── AI ───────────────────────────────────
export const aiApi = {
  summarize: (noteId) => api.post(`/ai/summarize/${noteId}`),
  generateTitle: (noteId) => api.post(`/ai/generate-title/${noteId}`),
  generateTags: (noteId) => api.post(`/ai/generate-tags/${noteId}`),
  extractActionItems: (noteId) => api.post(`/ai/action-items/${noteId}`),
  toLinkedIn: (noteId) => api.post(`/ai/linkedin/${noteId}`),
  improveWriting: (noteId) => api.post(`/ai/improve/${noteId}`),
  explainSimply: (noteId) => api.post(`/ai/explain/${noteId}`),
  generateFlashcards: (noteId) => api.post(`/ai/flashcards/${noteId}`),
  chatWithNote: (noteId, question) => api.post(`/ai/chat/${noteId}`, { question })
}

// ─── Dashboard ────────────────────────────
export const dashboardApi = {
  getStats: () => api.get('/dashboard/stats')
}

// ─── Upload ───────────────────────────────
export const uploadApi = {
  uploadToNote: (noteId, file) => {
    const formData = new FormData()
    formData.append('file', file)
    return api.post(`/upload/note/${noteId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  },
  deleteAttachment: (noteId, publicId) =>
    api.delete(`/upload/note/${noteId}/attachment/${encodeURIComponent(publicId)}`)
}

export default api
