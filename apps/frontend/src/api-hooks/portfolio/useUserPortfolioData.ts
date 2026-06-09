import {
  PortfolioStocksMarketNewsPaginated,
  PortfolioStocksMarketAlertsPaginated,
  PortfolioStocksUpcomingEarnings,
  PortfolioSectorWiseStocksAllocation,
  PortfolioBenchmarkDrawdownValueTrend,
} from '@ef-workspace/shared-utility';
import {
  getUserNews,
  getUserAlerts,
  getUserUpcomingEarnings,
  getUserSectorWiseAllocation,
  getUserBenchmarkDrawdownValueTrend,
} from '../../api/portfolio/portfolio';
import { useApiInfiniteQuery } from '../../hooks/useApiInfiniteQuery';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useUserNews = (
  country?: string,
  limit = 100,
  shouldFetchWhenInView = false,
  options?: { enabled?: boolean },
  filters?: {
    sectors?: string[];
    sentiments?: string[];
    sourceTypes?: string[];
  }
) => {
  return useApiInfiniteQuery<PortfolioStocksMarketNewsPaginated>({
    queryKey: [
      'user',
      'news',
      'infinite',
      country,
      (filters?.sectors || []).join('|'),
      (filters?.sentiments || []).join('|'),
      (filters?.sourceTypes || []).join('|'),
    ],
    queryFn: (apiClient, pageParam) => {
      return getUserNews(
        apiClient,
        country,
        limit,
        pageParam,
        filters?.sectors,
        filters?.sentiments,
        filters?.sourceTypes
      );
    },
    options: {
      shouldFetchWhenInView,
      enabled: options?.enabled !== undefined ? options.enabled : true,
      initialPageParam: 0,
      getNextPageParam: (lastPage: PortfolioStocksMarketNewsPaginated) => {
        if (!lastPage.hasNextPage) return undefined;
        const pageSize = lastPage.limit ?? limit;
        return lastPage.page * pageSize;
      },
    },
  });
};

export const useUserAlerts = (
  country?: string,
  limit = 100,
  shouldFetchWhenInView = false,
  options?: { enabled?: boolean },
  filters?: { sectors?: string[]; sentiments?: string[] }
) => {
  return useApiInfiniteQuery<PortfolioStocksMarketAlertsPaginated>({
    queryKey: [
      'user',
      'alerts',
      'infinite',
      country,
      (filters?.sectors || []).join('|'),
      (filters?.sentiments || []).join('|'),
    ],
    queryFn: (apiClient, pageParam) => {
      return getUserAlerts(
        apiClient,
        country,
        limit,
        pageParam,
        filters?.sectors,
        filters?.sentiments
      );
    },
    options: {
      shouldFetchWhenInView,
      enabled: options?.enabled !== undefined ? options.enabled : true,
      initialPageParam: 0,
      getNextPageParam: (lastPage: PortfolioStocksMarketAlertsPaginated) => {
        if (!lastPage.hasNextPage) return undefined;
        return lastPage.page * limit;
      },
    },
  });
};

export const useUserUpcomingEarnings = (
  country?: string,
  limit = 100,
  shouldFetchWhenInView = false,
  options?: { enabled?: boolean },
  filters?: { sectors?: string[]; sentiments?: string[] }
) => {
  return useApiQuery<PortfolioStocksUpcomingEarnings[]>(
    [
      'user',
      'upcoming-earnings',
      country,
      limit,
      (filters?.sectors || []).join('|'),
      (filters?.sentiments || []).join('|'),
    ],
    (apiClient) =>
      getUserUpcomingEarnings(
        apiClient,
        country,
        limit,
        0,
        filters?.sectors,
        filters?.sentiments
      ),
    shouldFetchWhenInView,
    {
      enabled: options?.enabled !== undefined ? options.enabled : true,
    }
  );
};

export const useUserUpcomingEarningsInfinite = (
  country?: string,
  limit = 10,
  shouldFetchWhenInView = false,
  options?: { enabled?: boolean },
  filters?: { sectors?: string[]; sentiments?: string[] }
) => {
  return useApiInfiniteQuery<PortfolioStocksUpcomingEarnings[]>({
    queryKey: [
      'user',
      'upcoming-earnings',
      'infinite',
      country,
      limit,
      (filters?.sectors || []).join('|'),
      (filters?.sentiments || []).join('|'),
    ],
    queryFn: (apiClient, pageParam) => {
      return getUserUpcomingEarnings(
        apiClient,
        country,
        limit,
        pageParam,
        filters?.sectors,
        filters?.sentiments
      );
    },
    options: {
      shouldFetchWhenInView,
      enabled: options?.enabled !== undefined ? options.enabled : true,
      initialPageParam: 0,
      getNextPageParam: (
        lastPage: PortfolioStocksUpcomingEarnings[],
        allPages: PortfolioStocksUpcomingEarnings[][]
      ) => {
        if (!Array.isArray(lastPage) || lastPage.length < limit)
          return undefined;
        return allPages.length * limit;
      },
    },
  });
};

export const useUserSectorWiseAllocation = (
  country?: string,
  shouldFetchWhenInView = false,
  options?: { enabled?: boolean }
) => {
  return useApiQuery<PortfolioSectorWiseStocksAllocation[]>(
    ['user', 'sector-wise-allocation', country],
    (apiClient) => getUserSectorWiseAllocation(apiClient, country),
    shouldFetchWhenInView,
    {
      enabled: options?.enabled !== undefined ? options.enabled : true,
    }
  );
};

export const useUserBenchmarkDrawdownValueTrend = (
  country?: string,
  days = 90,
  shouldFetchWhenInView = false,
  options?: { enabled?: boolean }
) => {
  return useApiQuery<PortfolioBenchmarkDrawdownValueTrend[]>(
    ['user', 'benchmark-drawdown-trend', country, days],
    (apiClient) => getUserBenchmarkDrawdownValueTrend(apiClient, country, days),
    shouldFetchWhenInView,
    {
      enabled: options?.enabled !== undefined ? options.enabled : true,
    }
  );
};
