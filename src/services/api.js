import axios from 'axios';

const api = axios.create({
  baseURL: 'https://chimera-backend-hp7x.onrender.com/api'
});

// Attach JWT token to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('chimera_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If token expired, redirect to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('chimera_token');
      localStorage.removeItem('chimera_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;