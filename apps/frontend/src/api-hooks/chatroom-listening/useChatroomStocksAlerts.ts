import { useInfiniteQuery } from '@tanstack/react-query';
import {
  ChatroomStocksAlerts,
  PaginatedResponse,
} from '@ef-workspace/shared-utility';
import { chatroomListeningQueries } from '../../api/chatroom-listening';
import { getStockCausalityNewsFeed } from '../../api/insights/insights';
import { useApiClient } from '../../providers/ApiClientProvider';
import { useMemo } from 'react';

import { startOfDay, endOfDay } from 'date-fns';
import { getTimeRange } from '../../app/chartroom-listening/utils/dateFilters';
import { mapCausalityNewsFeedToChatroomAlert } from '../../app/chartroom-listening/utils/causality-alert-mapper';

export type AlertsViewType = 'all' | 'news' | 'alerts' | 'announcements';

export const useChatroomStocksAlerts = (
  stockId: number,
  limit = 100,
  enabled = true,
  timeFilter = 'today',
  customDateRange?: { start: Date | null; end: Date | null },
  viewType: AlertsViewType = 'all'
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
        return { alertType: 'NEWS' as const, excludeAlertTypes: undefined };
      case 'alerts':
        /** Chatroom “Alerts”: all `vw_stocks_market_alerts` rows except news & issuer/exchange announcements. */
        return {
          alertType: undefined,
          excludeAlertTypes: ['NEWS', 'COMPANY_ANNOUNCEMENT'] as const,
        };
      case 'announcements':
        return {
          alertType: 'COMPANY_ANNOUNCEMENT' as const,
          excludeAlertTypes: undefined,
        };
      default:
        return { alertType: undefined, excludeAlertTypes: undefined };
    }
  }, [viewType]);

  /** Uses insights causality feed (`vw_stock_causality_news_feed`): always `entity_type=stock` + `relation_type=primary_stock` after `mapping_status=valid`; `tab` is `direct` (news) or `announcements`. */
  const usesCausalityFeed = viewType === 'news' || viewType === 'announcements';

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
      usesCausalityFeed ? 'causality' : 'market-alerts',
    ],
    queryFn: async ({ pageParam = 0 }) => {
      if (!apiClient) {
        throw new Error('API client cannot be empty');
      }
      if (usesCausalityFeed) {
        const tab = viewType === 'news' ? 'direct' : 'announcements';
        const res = await getStockCausalityNewsFeed(apiClient, stockId, {
          limit,
          offset: pageParam as number,
          tab,
          startDate,
          endDate,
        });
        const alertTypeForRow: 'NEWS' | 'COMPANY_ANNOUNCEMENT' =
          viewType === 'news' ? 'NEWS' : 'COMPANY_ANNOUNCEMENT';
        const dataRows = res?.data || [];
        return {
          ...res,
          data: dataRows.map((row) =>
            mapCausalityNewsFeedToChatroomAlert(row, alertTypeForRow)
          ),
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
