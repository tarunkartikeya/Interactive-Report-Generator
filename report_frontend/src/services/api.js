import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API request failed:', {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      data: error.response?.data,
      message: error.message,
    });
    return Promise.reject(error);
  }
);

export const parseApiError = (error) => {
  if (!error) return 'Unknown API error.';
  if (error.response) {
    if (typeof error.response.data === 'string' && error.response.data.trim()) {
      return error.response.data;
    }
    return (
      error.response.data?.detail ||
      error.response.data?.message ||
      error.response.data?.error ||
      error.response.data?.title ||
      (error.response.status === 403 ? 'Access denied by the backend. This account does not have permission for that report or action.' : null) ||
      `API request failed with status ${error.response.status}.`
    );
  }
  if (error.request) return 'No response from the API. Check network connectivity or backend service.';
  return error.message;
};

export const authAPI = {
  login: (username, password) => API.post('/api/auth/login', { username, password }),
  signup: (data) => API.post('/api/auth/signup', data),
};

export const reportAPI = {
  getDashboardConfig: (context = {}) => API.get('/api/dashboard/config', { params: context }),
  getTemplates: () => API.get('/api/reports/templates'),
  createReport: (data) => API.post('/api/reports/create', data),
  getHistory: (context = {}) => API.get('/api/reports/history', { params: context }),
  getReportDetails: (id, context = {}) => API.get(`/api/reports/${id}`, { params: context }),
  deleteReport: (id, context = {}) => API.delete(`/api/reports/${id}`, { params: context }),
  semanticSearch: (query, username) => API.post('/api/search/semantic', { query, username }),
  getAnalytics: () => API.get('/api/analytics/summary'),
  getLogs: (context = {}) => API.get('/api/logs', { params: context }),
  getQueryHistory: (context = {}) => API.get('/api/search/history', { params: context }),
  clearQueryHistory: (context = {}) => API.delete('/api/search/history', { params: context }),
};

export const userAPI = {
  createControlProfile: (data) => API.post('/api/users/control-profile', data),
  getControlProfiles: () => API.get('/api/users/control-profiles'),
  updateControlProfile: (id, data) => API.put(`/api/users/control-profile/${id}`, data),
  deleteControlProfile: (id) => API.delete(`/api/users/control-profile/${id}`),
  getUserByUsername: (username) => API.get(`/api/users/username/${username}`),
  getUsers: () => API.get('/api/users'),
  updateUserAccessLevel: (userId, accessLevel) =>
    API.put(`/api/users/${userId}/access-level`, { accessLevel }),
};

export const feedbackAPI = {
  getFeedbacks: () => API.get('/api/feedback'),
  getReportFeedback: (reportId) => API.get(`/api/feedback/report/${reportId}`),
  createFeedback: (data) => API.post('/api/feedback', data),
  deleteFeedback: (id) => API.delete(`/api/feedback/${id}`),
};

export default API;
