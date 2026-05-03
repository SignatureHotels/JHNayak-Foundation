import { PortfolioStocksUpcomingEarnings } from '@ef-workspace/shared-utility';
import { portfolioQueries } from '../../api/portfolio';
import { useApiQuery } from '../../hooks/useApiQuery';

export const usePortfolioUpcomingEarnings = (
  portfolioId: number,
  shouldFetchWhenInView = false,
  filters?: { sectors?: string[]; sentiments?: string[] }
) => {
  const query = portfolioQueries.upcomingEarnings(
    portfolioId,
    filters?.sectors,
    filters?.sentiments
  );
  return useApiQuery<PortfolioStocksUpcomingEarnings[]>(
    query.queryKey,
    query.queryFn,
    shouldFetchWhenInView,
    {
      enabled: !!portfolioId,
      staleTime: 5 * 60 * 1000,
      gcTime: 30 * 60 * 1000,
      refetchOnMount: false,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
    }
  );
};

