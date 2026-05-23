import { useInfiniteQuery } from '@tanstack/react-query';
import { PaginatedResponse, StocksMarketAlerts } from '@ef-workspace/shared-utility';
import { insightsQueries } from '../../api/insights';
import { useApiClient } from '../../providers/ApiClientProvider';
import { useMemo } from 'react';

export const useStockAlerts = (
  stockId: number,
  limit = 100,
  enabled = true,
  filters?: {
    alertType?: string;
    startDate?: string;
    endDate?: string;
    excludeAlertTypes?: string[];
  }
) => {
  const apiClient = useApiClient();

  const query = useInfiniteQuery<PaginatedResponse<StocksMarketAlerts>>({
    queryKey: ['insights', 'alerts', 'infinite', stockId, limit, filters],
    queryFn: ({ pageParam = 0 }) => {
      if (!apiClient) {
        throw new Error('API client cannot be empty');
      }
      return insightsQueries.stocksMarketAlerts(
        stockId,
        limit,
        pageParam as number,
        filters
      ).queryFn(apiClient);
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage) => {
      if (!lastPage.hasNextPage) return undefined;
      // Service returns 1-based page. Next offset = page * limit
      return lastPage.page * limit;
    },
    enabled: !!stockId && !!apiClient && enabled,
  });

  const { data, isLoading, error, isFetching, fetchNextPage, hasNextPage, isFetchingNextPage } = query;

  const alerts = useMemo<StocksMarketAlerts[]>(() => {
    if (!data) return [];
    return data.pages.flatMap((page) => page.data);
  }, [data]);

  return {
    data: alerts,
    isLoading: enabled ? isLoading : false,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetching,
    isInitialLoading: isLoading && !isFetchingNextPage,
  };
};
