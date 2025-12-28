import { useInfiniteQuery } from '@tanstack/react-query';
import { PortfolioStocksMarketAlertsPaginated } from '@ef-workspace/shared-utility';
import { getPortfolioAlerts } from '../../api/portfolio/portfolio';
import { useApiClient } from '../../providers/ApiClientProvider';

export const usePortfolioAlerts = (portfolioId: number, limit = 100) => {
  const apiClient = useApiClient();

  return useInfiniteQuery<PortfolioStocksMarketAlertsPaginated>({
    queryKey: ['portfolio', 'alerts', 'infinite', portfolioId],
    queryFn: ({ pageParam = 0 }) => {
      if (!apiClient) {
        throw new Error('API client cannot be empty');
      }
      return getPortfolioAlerts(
        apiClient,
        portfolioId,
        limit,
        pageParam as number
      );
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage) => {
      if (!lastPage.hasNextPage) return undefined;
      // Service returns 1-based page.
      // Next offset = page * limit
      return lastPage.page * limit;
    },
    enabled: !!portfolioId && !!apiClient,
  });
};
