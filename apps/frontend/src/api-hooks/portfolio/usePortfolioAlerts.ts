import { PortfolioStocksMarketAlertsPaginated } from '@ef-workspace/shared-utility';
import { getPortfolioAlerts } from '../../api/portfolio/portfolio';
import { useApiInfiniteQuery } from '../../hooks/useApiInfiniteQuery';

export const usePortfolioAlerts = (
  portfolioId: number,
  limit = 100,
  shouldFetchWhenInView = false,
  filters?: { sectors?: string[]; sentiments?: string[] }
) => {
  return useApiInfiniteQuery<PortfolioStocksMarketAlertsPaginated>({
    queryKey: [
      'portfolio',
      'alerts',
      'infinite',
      portfolioId,
      (filters?.sectors || []).join('|'),
      (filters?.sentiments || []).join('|'),
    ],
    queryFn: (apiClient, pageParam) => {
      return getPortfolioAlerts(
        apiClient,
        portfolioId,
        limit,
        pageParam,
        filters?.sectors,
        filters?.sentiments
      );
    },
    options: {
      shouldFetchWhenInView,
      enabled: !!portfolioId,
      initialPageParam: 0,
      staleTime: 5 * 60 * 1000,
      gcTime: 30 * 60 * 1000,
      refetchOnMount: false,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      getNextPageParam: (lastPage: PortfolioStocksMarketAlertsPaginated) => {
        if (!lastPage.hasNextPage) return undefined;
        return lastPage.page * limit;
      },
    },
  });
};
