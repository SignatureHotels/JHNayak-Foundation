import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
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
import { useApiClient } from '../../providers/ApiClientProvider';

export const useUserNews = (country?: string, limit = 100, options?: { enabled?: boolean }) => {
  const apiClient = useApiClient();

  return useInfiniteQuery<PortfolioStocksMarketNewsPaginated>({
    queryKey: ['user', 'news', 'infinite', country],
    queryFn: ({ pageParam = 0 }) => {
      if (!apiClient) {
        throw new Error('API client cannot be empty');
      }
      return getUserNews(apiClient, country, limit, pageParam as number);
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage) => {
      if (!lastPage.hasNextPage) return undefined;
      return lastPage.page * limit;
    },
    enabled: options?.enabled !== undefined ? options.enabled : !!apiClient,
  });
};

export const useUserAlerts = (country?: string, limit = 100, options?: { enabled?: boolean }) => {
  const apiClient = useApiClient();

  return useInfiniteQuery<PortfolioStocksMarketAlertsPaginated>({
    queryKey: ['user', 'alerts', 'infinite', country],
    queryFn: ({ pageParam = 0 }) => {
      if (!apiClient) {
        throw new Error('API client cannot be empty');
      }
      return getUserAlerts(apiClient, country, limit, pageParam as number);
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage) => {
      if (!lastPage.hasNextPage) return undefined;
      return lastPage.page * limit;
    },
    enabled: options?.enabled !== undefined ? options.enabled : !!apiClient,
  });
};

export const useUserUpcomingEarnings = (country?: string, options?: { enabled?: boolean }) => {
  const apiClient = useApiClient();

  return useQuery<PortfolioStocksUpcomingEarnings[]>({
    queryKey: ['user', 'upcoming-earnings', country],
    queryFn: () => {
      if (!apiClient) {
        throw new Error('API client cannot be empty');
      }
      return getUserUpcomingEarnings(apiClient, country);
    },
    enabled: options?.enabled !== undefined ? options.enabled : !!apiClient,
  });
};

export const useUserSectorWiseAllocation = (country?: string, options?: { enabled?: boolean }) => {
  const apiClient = useApiClient();

  return useQuery<PortfolioSectorWiseStocksAllocation[]>({
    queryKey: ['user', 'sector-wise-allocation', country],
    queryFn: () => {
      if (!apiClient) {
        throw new Error('API client cannot be empty');
      }
      return getUserSectorWiseAllocation(apiClient, country);
    },
    enabled: options?.enabled !== undefined ? options.enabled : !!apiClient,
  });
};

export const useUserBenchmarkDrawdownValueTrend = (country?: string, days = 90, options?: { enabled?: boolean }) => {
  const apiClient = useApiClient();

  return useQuery<PortfolioBenchmarkDrawdownValueTrend[]>({
    queryKey: ['user', 'benchmark-drawdown-trend', country, days],
    queryFn: () => {
      if (!apiClient) {
        throw new Error('API client cannot be empty');
      }
      return getUserBenchmarkDrawdownValueTrend(apiClient, country, days);
    },
    enabled: options?.enabled !== undefined ? options.enabled : !!apiClient,
  });
};
