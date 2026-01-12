import { QueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { emitAuthLogout } from './auth-events';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';
//const API_URL = import.meta.env.VITE_API_URL || process.env.VITE_API_URL;

const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 300000, // 5 minutes global timeout
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    const status = error?.response?.status;
    // Backend may return 401 (Unauthorized) or 402 (per middleware requirement)
    if (status === 401 || status === 402) {
      // Always emit; ToastProvider already dedupes, and ProtectedRoute needs this
      // to redirect immediately (localStorage changes don't trigger rerenders).
      emitAuthLogout({ reason: 'session-expired' });

      localStorage.removeItem('token');
      queryClient.clear();
    }
    return Promise.reject(error);
  }
);

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
    },
  },
});

export default apiClient;
