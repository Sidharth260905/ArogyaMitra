import axios from 'axios'
import { useAuthStore } from '../stores/authStore'

const API_URL = import.meta.env.DEV ? '' : (import.meta.env.VITE_API_URL || '')

const api = axios.create({ baseURL: API_URL })

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      useAuthStore.getState().logout()
    }
    return Promise.reject(err)
  }
)

export const getErrorMessage = (err: any): string => {
  const detail = err?.response?.data?.detail
  if (Array.isArray(detail)) {
    return detail.map((d: any) => d?.msg ?? d?.type ?? 'Validation error').join(', ')
  }
  if (typeof detail === 'object' && detail !== null) {
    return detail.msg ?? JSON.stringify(detail)
  }
  return detail || err?.response?.data?.message || err?.message || 'Request failed'
}

// Auth APIs
export const authApi = {
  register: (data: any) => api.post('/api/auth/register', data),
  login: (username: string, password: string) => {
    const form = new FormData()
    form.append('username', username)
    form.append('password', password)
    return api.post('/api/auth/login', form)
  },
  getMe: () => api.get('/api/auth/me'),
  updateProfile: (data: any) => api.put('/api/auth/profile', data),
}

// Workout APIs
export const workoutApi = {
  generatePlan: () => api.post('/api/workouts/generate-plan'),
  getCurrentPlan: () => api.get('/api/workouts/current-plan'),
  getSessions: () => api.get('/api/workouts/sessions'),
  completeSession: (id: number) => api.put(`/api/workouts/sessions/${id}/complete`),
}

// Nutrition APIs
export const nutritionApi = {
  generatePlan: () => api.post('/api/nutrition/generate-plan'),
  getCurrentPlan: () => api.get('/api/nutrition/current-plan'),
  logMeal: (data: any) => api.post('/api/nutrition/log', data),
  getLogs: () => api.get('/api/nutrition/logs'),
  getTodaySummary: () => api.get('/api/nutrition/today-summary'),
}

// Progress APIs
export const progressApi = {
  logProgress: (data: any) => api.post('/api/progress', data),
  getProgress: () => api.get('/api/progress'),
}

// Health APIs
export const healthApi = {
  getAssessment: () => api.get('/api/health/assessment'),
}

// Chat APIs
export const chatApi = {
  chat: (message: string, history: any[]) =>
    api.post('/api/chat/aromi', { message, chat_history: history }),
}

export default api
