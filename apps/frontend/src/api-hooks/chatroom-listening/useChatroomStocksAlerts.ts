import { useInfiniteQuery } from '@tanstack/react-query';
import { ChatroomStocksAlerts, PaginatedResponse } from '@ef-workspace/shared-utility';
import { chatroomListeningQueries } from '../../api/chatroom-listening';
import { useApiClient } from '../../providers/ApiClientProvider';
import { useMemo } from 'react';

export const useChatroomStocksAlerts = (stockId: number, limit = 100, enabled = true) => {
  const apiClient = useApiClient();

  const query = useInfiniteQuery<PaginatedResponse<ChatroomStocksAlerts>>({
    queryKey: ['chatroom-listening', 'alerts', 'infinite', stockId, limit],
    queryFn: ({ pageParam = 0 }) => {
      if (!apiClient) {
        throw new Error('API client cannot be empty');
      }
      return chatroomListeningQueries.stocksAlerts(stockId, limit, pageParam as number).queryFn(apiClient);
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

  const alerts = useMemo<ChatroomStocksAlerts[]>(() => {
    if (!data) return [];
    return data.pages.flatMap((page) => page.data);
  }, [data]);

  const total = useMemo(() => {
    if (!data || data.pages.length === 0) return 0;
    return data.pages[0].total || 0;
  }, [data]);

  return {
    data: alerts,
    total,
    isLoading: enabled ? isLoading : false,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetching,
    isInitialLoading: isLoading && !isFetchingNextPage,
  };
};

