import { useInfiniteQuery } from '@tanstack/react-query';
import { getPortfolioStocksDetails, getUserStocksDetails } from '../../api/portfolio/portfolio';
import { useApiClient } from '../../providers/ApiClientProvider';
import { PaginatedResponse, PortfolioStocksDetails } from '@ef-workspace/shared-utility';

export const usePortfolioStocksDetails = (
  portfolioId: number,
  limit = 50,
  options?: any
) => {
  const apiClient = useApiClient();

  return useInfiniteQuery({
    queryKey: ['portfolio', 'stocks-details', 'infinite', portfolioId],
    queryFn: ({ pageParam = 0 }) => {
      if (!apiClient) {
        throw new Error('API client cannot be empty');
      }
      return getPortfolioStocksDetails(
        apiClient,
        portfolioId,
        undefined,
        limit,
        pageParam as number,
        undefined,
        false
      );
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage: PaginatedResponse<PortfolioStocksDetails>) => {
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
  options?: any
) => {
  const apiClient = useApiClient();

  return useInfiniteQuery({
    queryKey: ['user', 'stocks-details', 'infinite', country],
    queryFn: ({ pageParam = 0 }) => {
      if (!apiClient) {
        throw new Error('API client cannot be empty');
      }
      return getUserStocksDetails(
        apiClient,
        country,
        undefined,
        limit,
        pageParam as number,
        undefined,
        true
      );
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage: PaginatedResponse<PortfolioStocksDetails>) => {
      if (!lastPage.hasNextPage) return undefined;
      return lastPage.page * limit;
    },
    ...options,
    enabled: options?.enabled !== undefined ? options.enabled : !!apiClient,
  });
};
