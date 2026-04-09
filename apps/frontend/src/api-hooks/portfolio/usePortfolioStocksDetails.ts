import { useInfiniteQuery, UseInfiniteQueryOptions } from '@tanstack/react-query';
import { getPortfolioStocksDetails, getUserStocksDetails } from '../../api/portfolio/portfolio';
import { useApiClient } from '../../providers/ApiClientProvider';

export const usePortfolioStocksDetails = (
  portfolioId: number,
  limit = 50,
  options?: Partial<UseInfiniteQueryOptions<any, Error, any, any, any>>
) => {
  const apiClient = useApiClient();

  return useInfiniteQuery({
    queryKey: ['portfolio', 'stocks-details', 'infinite', portfolioId],
    queryFn: ({ pageParam = 0 }) => {
      if (!apiClient) {
        throw new Error('API client cannot be empty');
      }
      return getPortfolioStocksDetails(apiClient, portfolioId, limit, pageParam as number);
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage) => {
      if (!lastPage.hasNextPage) return undefined;
      return lastPage.page * limit;
    },
    ...options,
    enabled: !!portfolioId && (options?.enabled !== undefined ? options.enabled : !!apiClient),
  });
};

export const useUserStocksDetails = (
  country?: string,
  limit = 50,
  options?: Partial<UseInfiniteQueryOptions<any, Error, any, any, any>>
) => {
  const apiClient = useApiClient();

  return useInfiniteQuery({
    queryKey: ['user', 'stocks-details', 'infinite', country],
    queryFn: ({ pageParam = 0 }) => {
      if (!apiClient) {
        throw new Error('API client cannot be empty');
      }
      return getUserStocksDetails(apiClient, country, limit, pageParam as number);
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage) => {
      if (!lastPage.hasNextPage) return undefined;
      return lastPage.page * limit;
    },
    ...options,
    enabled: options?.enabled !== undefined ? options.enabled : !!apiClient,
  });
};
