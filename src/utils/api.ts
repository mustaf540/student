import axios from 'axios';

// Create standardized axios instance
const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Automatically attach Bearer token to outstanding headers
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('sms_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercept for session expiration or unauthorized requests
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      console.warn('Authentication token invalid or expired. Resetting active session...');
      // Only clear if we actually have token cached to prevent recursive alerts
      if (localStorage.getItem('sms_token')) {
        localStorage.removeItem('sms_token');
        localStorage.removeItem('sms_user');
        window.location.reload();
      }
    }
    return Promise.reject(error);
  }
);

export default api;
