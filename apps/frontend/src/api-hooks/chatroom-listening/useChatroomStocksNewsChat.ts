import { useInfiniteQuery } from '@tanstack/react-query';
import { ChatroomStocksNewsChat, PaginatedResponse } from '@ef-workspace/shared-utility';
import { chatroomListeningQueries } from '../../api/chatroom-listening';
import { useApiClient } from '../../providers/ApiClientProvider';
import { useMemo } from 'react';

export const useChatroomStocksNewsChat = (
  stockId: number,
  limit = 100,
  enabled = true,
  startDate?: string,
  endDate?: string
) => {
  const apiClient = useApiClient();

  const query = useInfiniteQuery<PaginatedResponse<ChatroomStocksNewsChat>>({
    queryKey: ['chatroom-listening', 'news-chat', 'infinite', stockId, limit, startDate, endDate],
    queryFn: ({ pageParam = 0 }) => {
      if (!apiClient) {
        throw new Error('API client cannot be empty');
      }
      return chatroomListeningQueries.stocksNewsChat(stockId, limit, pageParam as number, startDate, endDate).queryFn(apiClient);
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage) => {
      if (!lastPage.hasNextPage) return undefined;
      return lastPage.page * limit;
    },
    enabled: !!stockId && !!apiClient && enabled,
  });

  const { data, isLoading, error, isFetching, fetchNextPage, hasNextPage, isFetchingNextPage } = query;

  const newsChat = useMemo<ChatroomStocksNewsChat[]>(() => {
    if (!data) return [];
    return data.pages.flatMap((page) => page.data);
  }, [data]);

  const total = useMemo(() => {
    if (!data || data.pages.length === 0) return 0;
    return data.pages[0].total;
  }, [data]);

  return {
    data: newsChat,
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

