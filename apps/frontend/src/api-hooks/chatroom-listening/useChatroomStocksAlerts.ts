import { useInfiniteQuery } from '@tanstack/react-query';
import {
  ChatroomStocksAlerts,
  PaginatedResponse,
} from '@ef-workspace/shared-utility';
import { chatroomListeningQueries } from '../../api/chatroom-listening';
import { getStockNewsFeed } from '../../api/news/news';
import { useApiClient } from '../../providers/ApiClientProvider';
import { useMemo } from 'react';

import { startOfDay, endOfDay } from 'date-fns';
import { getTimeRange } from '../../app/chartroom-listening/utils/dateFilters';
import { mapNewsFeedItemToChatroomAlert } from '../../app/chartroom-listening/utils/causality-alert-mapper';

export type AlertsCompactViewType = 'news-events' | 'alerts';
export type AlertsViewType = 'all' | 'news' | 'events' | 'alerts';

export const compactViewToFeedView = (
  view: AlertsCompactViewType
): AlertsViewType => (view === 'alerts' ? 'alerts' : 'all');

export const useChatroomStocksAlerts = (
  stockId: number,
  limit = 100,
  enabled = true,
  timeFilter = 'today',
  customDateRange?: { start: Date | null; end: Date | null },
  viewType: AlertsViewType = 'all',
  includeTotal = false
) => {
  const apiClient = useApiClient();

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

  const { alertType, excludeAlertTypes } = useMemo(() => {
    switch (viewType) {
      case 'news':
      case 'events':
      case 'all':
        return { alertType: undefined, excludeAlertTypes: undefined };
      case 'alerts':
        /** Chatroom “Alerts”: market alerts except news & exchange/issuer filings. */
        return {
          alertType: undefined,
          excludeAlertTypes: ['NEWS', 'COMPANY_ANNOUNCEMENT'] as const,
        };
      default:
        return { alertType: undefined, excludeAlertTypes: undefined };
    }
  }, [viewType]);

  const usesNewsFeed =
    viewType === 'all' || viewType === 'news' || viewType === 'events';

  const newsFeedKind = useMemo(() => {
    if (viewType === 'news') return 'news' as const;
    if (viewType === 'events') return 'events' as const;
    return 'all' as const;
  }, [viewType]);

  const query = useInfiniteQuery<PaginatedResponse<ChatroomStocksAlerts>>({
    queryKey: [
      'chatroom-listening',
      'alerts',
      'infinite',
      stockId,
      limit,
      startDate,
      endDate,
      viewType,
      usesNewsFeed ? 'news-feed' : 'market-alerts',
      usesNewsFeed ? newsFeedKind : null,
      includeTotal,
    ],
    queryFn: async ({ pageParam = 0 }) => {
      if (!apiClient) {
        throw new Error('API client cannot be empty');
      }
      if (usesNewsFeed) {
        const res = await getStockNewsFeed(apiClient, stockId, {
          limit,
          offset: pageParam as number,
          kind: newsFeedKind,
          startDate,
          endDate,
          includeTotal: includeTotal ? true : undefined,
        });
        const dataRows = res?.data || [];
        return {
          ...res,
          data: dataRows.map((row) => mapNewsFeedItemToChatroomAlert(row)),
        };
      }
      return chatroomListeningQueries
        .stocksAlerts(stockId, limit, pageParam as number, {
          startDate,
          endDate,
          alertType,
          excludeAlertTypes:
            excludeAlertTypes === undefined
              ? undefined
              : [...excludeAlertTypes],
          includeTotal: includeTotal ? true : undefined,
        })
        .queryFn(apiClient);
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage) => {
      if (!lastPage || !lastPage.hasNextPage) return undefined;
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

  const alerts = useMemo<ChatroomStocksAlerts[]>(() => {
    if (!data || !data.pages) return [];
    return data.pages.flatMap((page) => page?.data || []);
  }, [data]);

  const total = useMemo(() => {
    if (!data || !data.pages || data.pages.length === 0) return 0;
    return data.pages[0]?.total || 0;
  }, [data]);

  const finalIsLoading = enabled ? isLoading : false;

  return {
    data: alerts,
    total,
    isLoading: finalIsLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetching,
    isInitialLoading: finalIsLoading && !isFetchingNextPage,
  };
};
