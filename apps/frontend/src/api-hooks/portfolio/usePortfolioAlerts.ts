import { PortfolioStocksMarketAlertsPaginated } from '@ef-workspace/shared-utility';
import { getPortfolioAlerts } from '../../api/portfolio/portfolio';
import { useApiInfiniteQuery } from '../../hooks/useApiInfiniteQuery';

export const usePortfolioAlerts = (
  portfolioId: number,
  limit = 100,
  shouldFetchWhenInView = false
) => {
  return useApiInfiniteQuery<PortfolioStocksMarketAlertsPaginated>({
    queryKey: ['portfolio', 'alerts', 'infinite', portfolioId],
    queryFn: (apiClient, pageParam) => {
      return getPortfolioAlerts(apiClient, portfolioId, limit, pageParam);
    },
    options: {
      shouldFetchWhenInView,
      enabled: !!portfolioId,
      initialPageParam: 0,
      getNextPageParam: (lastPage: PortfolioStocksMarketAlertsPaginated) => {
        if (!lastPage.hasNextPage) return undefined;
        return lastPage.page * limit;
      },
    },
  });
};
