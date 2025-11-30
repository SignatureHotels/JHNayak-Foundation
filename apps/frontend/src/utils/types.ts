import { UseQueryOptions } from '@tanstack/react-query';
import { AxiosInstance } from 'axios';

export type ApiQueryFn<T> = (apiClient: AxiosInstance) => Promise<T>;

export type ApiQueryOptions<TData, TError> = Omit<
  UseQueryOptions<TData, TError>,
  'queryFn' | 'queryKey'
>;
