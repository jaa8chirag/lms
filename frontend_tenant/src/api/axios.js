import axios from 'axios';
import { useAuthStore } from '../store/authStore';

/**
 * Axios instance pre-configured with:
 * - Base URL
 * - JWT token injection from Zustand store
 * - Tenant header from window.location (multi-tenant)
 * - 401 auto-logout
 */
const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
});

// Request interceptor — attach auth token and tenant info
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  // Send current hostname so the backend can resolve the tenant
  config.headers['X-Tenant-Domain'] = window.location.hostname;
  return config;
}, (error) => Promise.reject(error));

// Response interceptor — handle 401 (session expired)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Auto-logout on expired token
      useAuthStore.getState().logout();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
