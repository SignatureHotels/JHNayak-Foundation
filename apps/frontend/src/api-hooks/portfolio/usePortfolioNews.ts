import { PortfolioStocksMarketNewsPaginated } from '@ef-workspace/shared-utility';
import { getPortfolioNews } from '../../api/portfolio/portfolio';
import { useApiInfiniteQuery } from '../../hooks/useApiInfiniteQuery';

export const usePortfolioNews = (
  portfolioId: number,
  limit = 100,
  shouldFetchWhenInView = false
) => {
  return useApiInfiniteQuery<PortfolioStocksMarketNewsPaginated>({
    queryKey: ['portfolio', 'news', 'infinite', portfolioId],
    queryFn: (apiClient, pageParam) => {
      return getPortfolioNews(apiClient, portfolioId, limit, pageParam);
    },
    options: {
      shouldFetchWhenInView,
      enabled: !!portfolioId,
      initialPageParam: 0,
      getNextPageParam: (lastPage: PortfolioStocksMarketNewsPaginated) => {
        if (!lastPage.hasNextPage) return undefined;
        return lastPage.page * limit;
      },
    },
  });
};
