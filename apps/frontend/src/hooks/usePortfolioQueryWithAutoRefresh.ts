import { QueryKey, UseQueryResult } from '@tanstack/react-query';
import { RefCallback } from 'react';
import { useApiQuery } from './useApiQuery';
import { ApiQueryFn, ApiQueryOptions } from '../utils/types';

/**
 * Default auto-refresh interval in milliseconds (1 minute)
 * Can be overridden via VITE_AUTO_REFRESH_INTERVAL environment variable
 */
const DEFAULT_AUTO_REFRESH_INTERVAL = 60000; // 1 minute

const getAutoRefreshInterval = (): number => {
  const envInterval = import.meta.env.VITE_AUTO_REFRESH_INTERVAL;
  if (envInterval) {
    const parsed = parseInt(envInterval, 10);
    if (!isNaN(parsed) && parsed > 0) {
      return parsed;
    }
  }
  return DEFAULT_AUTO_REFRESH_INTERVAL;
};

/**
 * Custom hook that wraps useApiQuery with automatic refresh functionality
 * for portfolio-related queries. Refreshes data every minute by default.
 *
 * @param queryKey - The query key for React Query
 * @param queryFn - The query function to execute
 * @param shouldFetchWhenInView - Whether to fetch only when element is in view
 * @param options - Additional query options (refetchInterval can be overridden here)
 * @returns Query result with auto-refresh enabled
 */
export function usePortfolioQueryWithAutoRefresh<
  TData = unknown,
  TError = Error
>(
  queryKey: QueryKey,
  queryFn: ApiQueryFn<TData>,
  shouldFetchWhenInView = false,
  options?: ApiQueryOptions<TData, TError> & {
    /**
     * Override the default auto-refresh interval (in milliseconds)
     * Set to false to disable auto-refresh for this specific query
     */
    refetchInterval?: number | false;
  }
): UseQueryResult<TData, TError> & {
  ref: RefCallback<Element | null>;
  inView: boolean;
} {
  // Get the default interval
  const defaultInterval = getAutoRefreshInterval();

  // Use provided refetchInterval or default, but allow false to disable
  const refetchInterval =
    options?.refetchInterval !== undefined
      ? options.refetchInterval
      : defaultInterval;

  // Extract refetchInterval from options to avoid passing it twice
  const { refetchInterval: _, ...restOptions } = options || {};

  return useApiQuery<TData, TError>(
    queryKey,
    queryFn,
    shouldFetchWhenInView,
    {
      ...restOptions,
      refetchInterval,
      // Don't refetch when tab is in background to save resources
      refetchIntervalInBackground: false,
    }
  );
}

