import { QueryClient } from '@tanstack/react-query';
import {
  type InternalAxiosRequestConfig,
  type AxiosResponse,
  isAxiosError,
} from 'axios';
import axios from 'axios';
import type { RefreshResponse } from '@ef-workspace/shared-utility';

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
  _portfolioDebugStartMs?: number;
  _portfolioDebugTimerId?: number;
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

function isPortfolioApiDebugEnabled() {
  return (
    import.meta.env.VITE_PORTFOLIO_API_DEBUG === 'true' ||
    window.localStorage.getItem('portfolioApiDebug') === 'true'
  );
}

function isPortfolioDebugRequest(config?: InternalAxiosRequestConfig) {
  return isPortfolioApiDebugEnabled() && !!config?.url?.includes('/portfolio/');
}

function getRequestDebugLabel(config: InternalAxiosRequestConfig) {
  const method = (config.method || 'GET').toUpperCase();
  const url = `${config.baseURL || ''}${config.url || ''}`;
  const params = config.params ? ` params=${JSON.stringify(config.params)}` : '';
  return `${method} ${url}${params}`;
}

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  if (isPortfolioDebugRequest(config)) {
    const debugConfig = config as AuthAwareRequestConfig;
    debugConfig._portfolioDebugStartMs = Date.now();
    const label = getRequestDebugLabel(config);
    console.info(`[portfolio-api-debug] start ${label}`);
    debugConfig._portfolioDebugTimerId = window.setTimeout(() => {
      console.warn(`[portfolio-api-debug] still-pending-after-10s ${label}`);
    }, 10_000);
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
    const config = response.config as AuthAwareRequestConfig;
    if (isPortfolioDebugRequest(config)) {
      if (config._portfolioDebugTimerId != null) {
        window.clearTimeout(config._portfolioDebugTimerId);
      }
      const durationMs =
        config._portfolioDebugStartMs != null
          ? Date.now() - config._portfolioDebugStartMs
          : undefined;
      console.info(
        `[portfolio-api-debug] success status=${response.status} durationMs=${
          durationMs ?? 'n/a'
        } ${getRequestDebugLabel(config)}`
      );
    }
    return response;
  },
  async (error) => {
    const status = error?.response?.status;
    const original = error?.config as AuthAwareRequestConfig | undefined;

    if (isPortfolioDebugRequest(original)) {
      if (original?._portfolioDebugTimerId != null) {
        window.clearTimeout(original._portfolioDebugTimerId);
      }
      const durationMs =
        original?._portfolioDebugStartMs != null
          ? Date.now() - original._portfolioDebugStartMs
          : undefined;
      console.error(
        `[portfolio-api-debug] error status=${status ?? 'n/a'} code=${
          error?.code ?? 'n/a'
        } durationMs=${durationMs ?? 'n/a'} ${
          original ? getRequestDebugLabel(original) : 'unknown-request'
        } message=${error?.message ?? 'unknown'}`
      );
    }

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
