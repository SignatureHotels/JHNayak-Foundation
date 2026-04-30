import { QueryKey, useInfiniteQuery, UseInfiniteQueryResult, InfiniteData, DefaultError } from '@tanstack/react-query';
import { useInView } from 'react-intersection-observer';
import { RefCallback } from 'react';
import { useApiClient } from '../providers/ApiClientProvider';
import { AxiosInstance } from 'axios';

export interface ApiInfiniteQueryOptions<TData, TError = DefaultError> {
  enabled?: boolean;
  initialPageParam?: number;
  getNextPageParam: (lastPage: TData, allPages: TData[]) => number | undefined;
  staleTime?: number;
  gcTime?: number;
  shouldFetchWhenInView?: boolean;
  refetchOnMount?: boolean | 'always';
  refetchOnWindowFocus?: boolean;
  refetchOnReconnect?: boolean;
}

export function useApiInfiniteQuery<TData = unknown, TError = DefaultError>(params: {
  queryKey: QueryKey;
  queryFn: (apiClient: AxiosInstance, pageParam: number) => Promise<TData>;
  options: ApiInfiniteQueryOptions<TData, TError>;
}): UseInfiniteQueryResult<InfiniteData<TData>, TError> & {
  ref: RefCallback<Element | null>;
  inView: boolean;
} {
  const { queryKey, queryFn, options } = params;
  const apiClient = useApiClient();
  const { ref, inView } = useInView();
  const enabledFromOptions = options.enabled;

  const query = useInfiniteQuery<TData, TError, InfiniteData<TData>>({
    queryKey,
    queryFn: ({ pageParam = 0 }) => {
      if (!apiClient) {
        throw new Error('API client cannot be empty');
      }
      return queryFn(apiClient, pageParam as number);
    },
    initialPageParam: options.initialPageParam ?? 0,
    getNextPageParam: options.getNextPageParam,
    enabled: options.shouldFetchWhenInView
      ? inView && enabledFromOptions
      : enabledFromOptions ?? true,
    staleTime: options.staleTime,
    gcTime: options.gcTime,
    refetchOnMount: options.refetchOnMount,
    refetchOnWindowFocus: options.refetchOnWindowFocus,
    refetchOnReconnect: options.refetchOnReconnect,
  });

  return {
    ...query,
    ref,
    inView,
  };
}
