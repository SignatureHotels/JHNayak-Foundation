import { PortfolioStocksMarketNewsPaginated } from '@ef-workspace/shared-utility';
import { getPortfolioNews } from '../../api/portfolio/portfolio';
import { useApiInfiniteQuery } from '../../hooks/useApiInfiniteQuery';

export const usePortfolioNews = (
  portfolioId: number,
  limit = 100,
  shouldFetchWhenInView = false,
  filters?: {
    sectors?: string[];
    sentiments?: string[];
    sourceTypes?: string[];
  }
) => {
  return useApiInfiniteQuery<PortfolioStocksMarketNewsPaginated>({
    queryKey: [
      'portfolio',
      'news',
      'infinite',
      portfolioId,
      (filters?.sectors || []).join('|'),
      (filters?.sentiments || []).join('|'),
      (filters?.sourceTypes || []).join('|'),
    ],
    queryFn: (apiClient, pageParam) => {
      return getPortfolioNews(
        apiClient,
        portfolioId,
        limit,
        pageParam,
        filters?.sectors,
        filters?.sentiments,
        filters?.sourceTypes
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
      getNextPageParam: (lastPage: PortfolioStocksMarketNewsPaginated) => {
        if (!lastPage.hasNextPage) return undefined;
        const pageSize = lastPage.limit ?? limit;
        return lastPage.page * pageSize;
      },
    },
  });
};
