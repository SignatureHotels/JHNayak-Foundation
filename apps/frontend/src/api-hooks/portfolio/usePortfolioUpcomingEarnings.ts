import { PortfolioStocksUpcomingEarnings } from '@ef-workspace/shared-utility';
import { portfolioQueries } from '../../api/portfolio';
import { usePortfolioQueryWithAutoRefresh } from '../../hooks/usePortfolioQueryWithAutoRefresh';

export const usePortfolioUpcomingEarnings = (portfolioId: number) => {
  const query = portfolioQueries.upcomingEarnings(portfolioId);
  return usePortfolioQueryWithAutoRefresh<PortfolioStocksUpcomingEarnings[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!portfolioId,
    }
  );
};

