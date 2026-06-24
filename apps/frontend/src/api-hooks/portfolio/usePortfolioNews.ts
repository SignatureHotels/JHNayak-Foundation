import { NewsFeedPaginated } from '@ef-workspace/shared-utility';
import { getPortfolioNewsFeed } from '../../api/news/news';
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
  return useApiInfiniteQuery<NewsFeedPaginated>({
    queryKey: [
      'news',
      'portfolio',
      'infinite',
      portfolioId,
      (filters?.sectors || []).join('|'),
      (filters?.sentiments || []).join('|'),
      (filters?.sourceTypes || []).join('|'),
    ],
    queryFn: (apiClient, pageParam) => {
      return getPortfolioNewsFeed(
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
      getNextPageParam: (lastPage: NewsFeedPaginated) => {
        if (!lastPage.hasNextPage) return undefined;
        const pageSize = lastPage.limit ?? limit;
        return lastPage.page * pageSize;
      },
    },
  });
};
