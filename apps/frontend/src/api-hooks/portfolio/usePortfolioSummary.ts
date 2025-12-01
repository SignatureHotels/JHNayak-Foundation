import { PortfolioSummary } from '@ef-workspace/shared-utility';
import { portfolioQueries } from '../../api/portfolio';
import { usePortfolioQueryWithAutoRefresh } from '../../hooks/usePortfolioQueryWithAutoRefresh';

export const usePortfolioSummary = (portfolioId: number) => {
  const query = portfolioQueries.summary(portfolioId);
  return usePortfolioQueryWithAutoRefresh<PortfolioSummary[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!portfolioId,
    }
  );
};

