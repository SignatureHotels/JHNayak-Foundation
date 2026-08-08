import { QueryClient } from '@tanstack/react-query';
import {
  type InternalAxiosRequestConfig,
  type AxiosResponse,
  isAxiosError,
} from 'axios';
import axios from 'axios';
import type { RefreshResponse } from '@jhnayak-workspace/shared-utility';

import { emitAuthLogout } from './auth-events';
import {
  clearAccessToken,
  getAccessToken,
  setAccessToken,
} from './auth-storage';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

const AUTH_REFRESH_EXEMPT_PATHS = [
  '/auth/login',
  '/auth/refresh',
  '/auth/logout',
  '/auth/signup-init',
  '/auth/signup-complete',
  '/auth/forgot-password',
  '/auth/reset-password',
];

export type AuthAwareRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
  _skipAuthRefresh?: boolean;
};

type RefreshAccessTokenOptions = {
  suppressSessionExpiredEvent?: boolean;
  suppressServiceUnavailableEvent?: boolean;
  retryOnServiceUnavailable?: boolean;
};

const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 300000, // 5 minutes global timeout
  withCredentials: true,
});

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

let refreshPromise: Promise<string> | null = null;

function shouldSkipRefresh(config?: AuthAwareRequestConfig) {
  if (!config) {
    return true;
  }

  if (config._skipAuthRefresh) {
    return true;
  }

  return AUTH_REFRESH_EXEMPT_PATHS.some((path) => config.url?.includes(path));
}

function isRetryableAuthStatus(status?: number) {
  return status === 401 || status === 402;
}

function delay(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function handleExpiredSession(suppressSessionExpiredEvent?: boolean) {
  clearAccessToken();
  queryClient.clear();

  if (!suppressSessionExpiredEvent) {
    emitAuthLogout({ reason: 'session-expired' });
  }
}

function handleSessionServiceUnavailable(
  suppressServiceUnavailableEvent?: boolean
) {
  if (suppressServiceUnavailableEvent) {
    return;
  }

  emitAuthLogout({
    reason: 'session-service-unavailable',
    message: 'Session service unavailable. Please retry.',
  });
}

async function performRefresh(
  options: RefreshAccessTokenOptions
): Promise<string> {
  try {
    const response = await apiClient.post<RefreshResponse>(
      '/auth/refresh',
      undefined,
      {
        _skipAuthRefresh: true,
      } as AuthAwareRequestConfig
    );

    const token = response.data.access_token;
    setAccessToken(token);
    return token;
  } catch (error) {
    const status = isAxiosError(error) ? error.response?.status : undefined;

    if (status === 503 && options.retryOnServiceUnavailable !== false) {
      await delay(250);
      return performRefresh({
        ...options,
        retryOnServiceUnavailable: false,
      });
    }

    if (status === 503 || (status != null && status >= 500)) {
      handleSessionServiceUnavailable(options.suppressServiceUnavailableEvent);
      throw error;
    }

    if (isRetryableAuthStatus(status)) {
      handleExpiredSession(options.suppressSessionExpiredEvent);
    }

    throw error;
  }
}

export async function refreshAccessToken(
  options: RefreshAccessTokenOptions = {}
) {
  refreshPromise ??= performRefresh(options).finally(() => {
    refreshPromise = null;
  });

  return refreshPromise;
}

apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  async (error) => {
    const status = error?.response?.status;
    const original = error?.config as AuthAwareRequestConfig | undefined;

    if (
      !original ||
      shouldSkipRefresh(original) ||
      original._retry ||
      !isRetryableAuthStatus(status)
    ) {
      return Promise.reject(error);
    }

    original._retry = true;

    try {
      const token = await refreshAccessToken();
      original.headers = original.headers ?? {};
      original.headers.Authorization = `Bearer ${token}`;
      return apiClient.request(original);
    } catch (refreshError) {
      return Promise.reject(refreshError);
    }
  }
);

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      staleTime: 5 * 60 * 1000,
    },
  },
});

export default apiClient;
