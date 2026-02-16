import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add auth token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth endpoints
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  validate: () => api.get('/auth/validate')
};

// Match endpoints
export const matchAPI = {
  getAll: (params) => api.get('/matches', { params }),
  getById: (id) => api.get(`/matches/${id}`),
  getLive: () => api.get('/matches/live'),
  getUpcoming: () => api.get('/matches/upcoming'),
  getWithCommentary: (id, params) => api.get(`/matches/${id}/commentary`, { params }),
  create: (data) => api.post('/matches', data)
};

// Broadcast endpoints (admin only)
export const broadcastAPI = {
  updateScore: (data) => api.post('/broadcast/update-score', data),
  addCommentary: (data) => api.post('/broadcast/add-commentary', data),
  updateStatus: (matchId, status) => api.patch(`/broadcast/match-status/${matchId}`, { status })
};

export default api;
