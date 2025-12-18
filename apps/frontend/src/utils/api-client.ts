import { QueryClient } from '@tanstack/react-query';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';
//const API_URL = import.meta.env.VITE_API_URL || process.env.VITE_API_URL;

const apiClient = axios.create({
  baseURL: API_URL,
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