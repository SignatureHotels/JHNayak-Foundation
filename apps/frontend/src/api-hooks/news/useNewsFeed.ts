import { useInfiniteQuery } from '@tanstack/react-query';
import {
  NewsFeedItem,
  NewsFeedKindParam,
  NewsFeedPaginated,
} from '@ef-workspace/shared-utility';
import { newsQueries } from '../../api/news';
import { useApiClient } from '../../providers/ApiClientProvider';
import { useMemo } from 'react';

type StockFeedOptions = {
  scope: 'stock';
  stockId: number;
  kind?: NewsFeedKindParam;
  startDate?: string;
  endDate?: string;
  search?: string;
  includeTotal?: boolean;
};

type PortfolioFeedOptions = {
  scope: 'portfolio';
  portfolioId: number;
  sectors?: string[];
  sentiments?: string[];
  sourceTypes?: string[];
};

type MarketFeedOptions = {
  scope: 'market';
  country?: string;
  sectors?: string[];
  sentiments?: string[];
  sourceTypes?: string[];
};

export type UseNewsFeedOptions =
  | StockFeedOptions
  | PortfolioFeedOptions
  | MarketFeedOptions;

export const useNewsFeed = (
  limit = 100,
  enabled = true,
  options: UseNewsFeedOptions
) => {
  const apiClient = useApiClient();

  const queryKey = useMemo(() => {
    if (options.scope === 'stock') {
      return [
        'news',
        'stock',
        'infinite',
        options.stockId,
        limit,
        options.kind ?? 'all',
        options.startDate,
        options.endDate,
        options.search,
        options.includeTotal ?? false,
      ];
    }
    if (options.scope === 'portfolio') {
      return [
        'news',
        'portfolio',
        'infinite',
        options.portfolioId,
        limit,
        (options.sectors || []).join('|'),
        (options.sentiments || []).join('|'),
        (options.sourceTypes || []).join('|'),
      ];
    }
    return [
      'news',
      'market',
      'infinite',
      options.country,
      limit,
      (options.sectors || []).join('|'),
      (options.sentiments || []).join('|'),
      (options.sourceTypes || []).join('|'),
    ];
  }, [limit, options]);

  const query = useInfiniteQuery<NewsFeedPaginated>({
    queryKey,
    queryFn: ({ pageParam = 0 }) => {
      if (!apiClient) {
        throw new Error('API client cannot be empty');
      }
      if (options.scope === 'stock') {
        return newsQueries
          .stockFeed(options.stockId, {
            limit,
            offset: pageParam as number,
            kind: options.kind ?? 'all',
            startDate: options.startDate,
            endDate: options.endDate,
            search: options.search,
            includeTotal: options.includeTotal === true ? true : undefined,
          })
          .queryFn(apiClient);
      }
      if (options.scope === 'portfolio') {
        return newsQueries
          .portfolioFeed(
            options.portfolioId,
            limit,
            pageParam as number,
            options.sectors,
            options.sentiments,
            options.sourceTypes
          )
          .queryFn(apiClient);
      }
      return newsQueries
        .marketFeed(
          options.country,
          limit,
          pageParam as number,
          options.sectors,
          options.sentiments,
          options.sourceTypes
        )
        .queryFn(apiClient);
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage) => {
      if (!lastPage.hasNextPage) return undefined;
      return lastPage.page * lastPage.limit;
    },
    enabled:
      !!apiClient &&
      enabled &&
      (options.scope === 'stock'
        ? !!options.stockId
        : options.scope === 'portfolio'
          ? !!options.portfolioId
          : true),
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

  const items = useMemo<NewsFeedItem[]>(() => {
    if (!data) return [];
    return data.pages.flatMap((page) => page.data);
  }, [data]);

  const total = useMemo(() => {
    if (!data || data.pages.length === 0) return 0;
    return data.pages[0]?.total || 0;
  }, [data]);

  return {
    data: items,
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
