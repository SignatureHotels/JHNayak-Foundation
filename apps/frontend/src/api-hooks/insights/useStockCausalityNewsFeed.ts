import { useInfiniteQuery } from '@tanstack/react-query';
import {
  PaginatedResponse,
  StockCausalityNewsFeed,
} from '@ef-workspace/shared-utility';
import { insightsQueries } from '../../api/insights';
import { useApiClient } from '../../providers/ApiClientProvider';
import { useMemo } from 'react';

const DEFAULT_TAB = 'direct';

export const useStockCausalityNewsFeed = (
  stockId: number,
  limit = 100,
  enabled = true,
  filters?: {
    tab?: string;
    startDate?: string;
    endDate?: string;
  }
) => {
  const apiClient = useApiClient();

  const query = useInfiniteQuery<PaginatedResponse<StockCausalityNewsFeed>>({
    queryKey: [
      'insights',
      'stock-causality-news-feed',
      'infinite',
      stockId,
      limit,
      filters?.tab ?? DEFAULT_TAB,
      filters?.startDate,
      filters?.endDate,
    ],
    queryFn: ({ pageParam = 0 }) => {
      if (!apiClient) {
        throw new Error('API client cannot be empty');
      }
      return insightsQueries
        .stockCausalityNewsFeed(stockId, {
          limit,
          offset: pageParam as number,
          tab: filters?.tab ?? DEFAULT_TAB,
          startDate: filters?.startDate,
          endDate: filters?.endDate,
        })
        .queryFn(apiClient);
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage) => {
      if (!lastPage.hasNextPage) return undefined;
      return lastPage.page * lastPage.limit;
    },
    enabled: !!stockId && !!apiClient && enabled,
  });

  const {
    data,
    isLoading,
    error,
    isFetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = query;

  const items = useMemo<StockCausalityNewsFeed[]>(() => {
    if (!data) return [];
    return data.pages.flatMap((page) => page.data);
  }, [data]);

  return {
    data: items,
    isLoading: enabled ? isLoading : false,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetching,
    isInitialLoading: isLoading && !isFetchingNextPage,
  };
};
