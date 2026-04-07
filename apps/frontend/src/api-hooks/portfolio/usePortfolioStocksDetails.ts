import { PortfolioStocksDetails } from '@ef-workspace/shared-utility';
import { portfolioQueries } from '../../api/portfolio';
import { useApiQuery } from '../../hooks/useApiQuery';

export const usePortfolioStocksDetails = (
  portfolioId: number,
  options?: { enabled?: boolean }
) => {
  const query = portfolioQueries.stocksDetails(portfolioId);
  return useApiQuery<PortfolioStocksDetails[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!portfolioId,
      staleTime: 60000, // 1 minute cache to prevent redundant fetching on navigation
      ...options,
    }
  );
};

export const useUserStocksDetails = (
  country?: string,
  options?: { enabled?: boolean }
) => {
  const query = portfolioQueries.stocksDetailsUser(country);
  return useApiQuery<PortfolioStocksDetails[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      staleTime: 60000,
      ...options,
    }
  );
};

