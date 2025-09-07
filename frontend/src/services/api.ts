import axios from 'axios'
import toast from 'react-hot-toast'

// For development we use Vite proxy (/api). In production, set VITE_API_BASE_URL to your backend URL.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    
    const message = error.response?.data?.message || 'An error occurred'
    if (error.response?.status >= 500) {
      toast.error('Server error. Please try again later.')
    } else if (error.response?.status !== 401) {
      toast.error(message)
    }
    
    return Promise.reject(error)
  }
)

// Auth API
export const authAPI = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  
  register: (userData: any) =>
    api.post('/auth/register', userData),
  
  getCurrentUser: () =>
    api.get('/auth/me'),
  
  updateProfile: (userData: any) =>
    api.put('/auth/profile', userData),
}

// Habits API
export const habitsAPI = {
  getHabits: (isActive?: boolean) =>
    api.get('/habits', { params: { isActive } }),
  
  getHabit: (id: string) =>
    api.get(`/habits/${id}`),
  
  createHabit: (habitData: any) =>
    api.post('/habits', habitData),
  
  updateHabit: (id: string, habitData: any) =>
    api.put(`/habits/${id}`, habitData),
  
  deleteHabit: (id: string) =>
    api.delete(`/habits/${id}`),
  
  getHabitStats: (id: string) =>
    api.get(`/habits/${id}/stats`),
}

// Checkins API
export const checkinsAPI = {
  getCheckins: (params?: any) =>
    api.get('/checkins', { params }),
  
  getCheckinsByDate: (date: string) =>
    api.get(`/checkins/date/${date}`),
  
  createOrUpdateCheckin: (checkinData: any) =>
    api.post('/checkins', checkinData),
  
  deleteCheckin: (id: string) =>
    api.delete(`/checkins/${id}`),
}

// Friends API
export const friendsAPI = {
  searchUsers: (query: string, page = 1, limit = 10) =>
    api.get('/friends/search', { params: { query, page, limit } }),
  
  followUser: (userId: string) =>
    api.post(`/friends/follow/${userId}`),
  
  unfollowUser: (userId: string) =>
    api.delete(`/friends/unfollow/${userId}`),
  
  getFollowing: (page = 1, limit = 20) =>
    api.get('/friends/following', { params: { page, limit } }),
  
  getFollowers: (page = 1, limit = 20) =>
    api.get('/friends/followers', { params: { page, limit } }),
  
  getFriendsActivity: (page = 1, limit = 20) =>
    api.get('/friends/activity', { params: { page, limit } }),
  
  getUserProfile: (username: string) =>
    api.get(`/friends/profile/${username}`),
}

export default api
