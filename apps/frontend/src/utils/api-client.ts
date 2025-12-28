import { QueryClient } from '@tanstack/react-query';
import axios from 'axios';
//const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';
const API_URL = import.meta.env.VITE_API_URL || process.env.VITE_API_URL;

const apiClient = axios.create({
  baseURL: API_URL,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Deduplicate /api prefix if present in both baseURL and url
  if (config.baseURL?.endsWith('/api') && config.url?.startsWith('/api/')) {
    config.url = config.url.substring(4);
  } else if (config.baseURL?.endsWith('/api') && config.url?.startsWith('api/')) {
    config.url = config.url.substring(3);
  }

  return config;
});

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