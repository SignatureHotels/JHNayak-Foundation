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
  options?: { enabled?: boolean }
) => {
  return useApiInfiniteQuery<PortfolioStocksMarketNewsPaginated>({
    queryKey: ['user', 'news', 'infinite', country],
    queryFn: (apiClient, pageParam) => {
      return getUserNews(apiClient, country, limit, pageParam);
    },
    options: {
      shouldFetchWhenInView,
      enabled: options?.enabled !== undefined ? options.enabled : true,
      initialPageParam: 0,
      getNextPageParam: (lastPage: PortfolioStocksMarketNewsPaginated) => {
        if (!lastPage.hasNextPage) return undefined;
        return lastPage.page * limit;
      },
    },
  });
};

export const useUserAlerts = (
  country?: string,
  limit = 100,
  shouldFetchWhenInView = false,
  options?: { enabled?: boolean }
) => {
  return useApiInfiniteQuery<PortfolioStocksMarketAlertsPaginated>({
    queryKey: ['user', 'alerts', 'infinite', country],
    queryFn: (apiClient, pageParam) => {
      return getUserAlerts(apiClient, country, limit, pageParam);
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
  shouldFetchWhenInView = false,
  options?: { enabled?: boolean }
) => {
  return useApiQuery<PortfolioStocksUpcomingEarnings[]>(
    ['user', 'upcoming-earnings', country],
    (apiClient) => getUserUpcomingEarnings(apiClient, country),
    shouldFetchWhenInView,
    {
      enabled: options?.enabled !== undefined ? options.enabled : true,
    }
  );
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
