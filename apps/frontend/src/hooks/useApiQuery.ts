import { QueryKey, useQuery, UseQueryResult } from '@tanstack/react-query';
import { useApiClient } from '../providers/ApiClientProvider';
import { ApiQueryFn, ApiQueryOptions } from '../utils/types';
import { useInView } from 'react-intersection-observer';
import { RefCallback } from 'react';

export function useApiQuery<TData = unknown, TError = Error>(
  queryKey: QueryKey,
  queryFn: ApiQueryFn<TData>,
  shouldFetchWhenInView = false,
  options: ApiQueryOptions<TData, TError>
): UseQueryResult<TData, TError> & {
  ref: RefCallback<Element | null>;
  inView: boolean;
} {
  const apiClient = useApiClient();
  const { ref, inView } = useInView({
    triggerOnce: true,
    rootMargin: '400px 0px',
  });
  const enabledFromOptions = options.enabled;
  const query = useQuery<TData, TError>({
    queryKey,
    queryFn: () => {
      if (!apiClient) {
        throw new Error('API client cannot be empty');
      }
      return queryFn(apiClient);
    },
    enabled: shouldFetchWhenInView
      ? inView && enabledFromOptions
      : enabledFromOptions ?? true,
    ...options,
  });
  return {
    ...query,
    ref,
    inView,
  };
}
