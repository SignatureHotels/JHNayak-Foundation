import { PortfolioStocksUpcomingEarnings } from '@ef-workspace/shared-utility';
import { portfolioQueries } from '../../api/portfolio';
import { useApiQuery } from '../../hooks/useApiQuery';

export const usePortfolioUpcomingEarnings = (portfolioId: number) => {
  const query = portfolioQueries.upcomingEarnings(portfolioId);
  return useApiQuery<PortfolioStocksUpcomingEarnings[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!portfolioId,
    }
  );
};

