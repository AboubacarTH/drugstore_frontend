import axios from 'axios';
import { clearClientAuth, redirectToLogin } from './authClient';

const api = axios.create({
  // Use Vite dev server proxy by default; override with VITE_API_URL for production
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearClientAuth();
      redirectToLogin();
    }
    return Promise.reject(error);
  }
);

export default api;
