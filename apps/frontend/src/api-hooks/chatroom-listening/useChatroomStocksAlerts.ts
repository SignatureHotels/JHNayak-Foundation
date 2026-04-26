import { useInfiniteQuery } from '@tanstack/react-query';
import { ChatroomStocksAlerts, PaginatedResponse } from '@ef-workspace/shared-utility';
import { chatroomListeningQueries } from '../../api/chatroom-listening';
import { useApiClient } from '../../providers/ApiClientProvider';
import { useMemo } from 'react';

import { startOfDay, endOfDay } from 'date-fns';
import { getTimeRange } from '../../app/chartroom-listening/utils/dateFilters';

export type AlertsViewType = 'all' | 'news' | 'alerts' | 'announcements';

export const useChatroomStocksAlerts = (
  stockId: number,
  limit = 100,
  enabled = true,
  timeFilter: string = 'today',
  customDateRange?: { start: Date | null; end: Date | null },
  viewType: AlertsViewType = 'all'
) => {
  const apiClient = useApiClient();

  // Calculate startDate and endDate based on filters
  const { startDate, endDate } = useMemo(() => {
    let start: string | undefined;
    let end: string | undefined;

    if (timeFilter === 'custom' && customDateRange?.start && customDateRange?.end) {
      start = startOfDay(customDateRange.start).toISOString();
      end = endOfDay(customDateRange.end).toISOString();
    } else {
      const range = getTimeRange(timeFilter);
      start = range.startDate;
      end = range.endDate;
    }
    return { startDate: start, endDate: end };
  }, [timeFilter, customDateRange]);

  // Map viewType to alertType filter
  const alertType = useMemo(() => {
    switch (viewType) {
      case 'news':
        return 'NEWS';
      case 'alerts':
        return 'CHATROOM'; // 'CHATROOM' represents alerts in DB
      case 'announcements':
        return 'COMPANY_ANNOUNCEMENT';
      default:
        return undefined;
    }
  }, [viewType]);

  const query = useInfiniteQuery<PaginatedResponse<ChatroomStocksAlerts>>({
    queryKey: ['chatroom-listening', 'alerts', 'infinite', stockId, limit, startDate, endDate, viewType],
    queryFn: ({ pageParam = 0 }) => {
      if (!apiClient) {
        throw new Error('API client cannot be empty');
      }
      return chatroomListeningQueries.stocksAlerts(stockId, limit, pageParam as number, { startDate, endDate, alertType }).queryFn(apiClient);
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

