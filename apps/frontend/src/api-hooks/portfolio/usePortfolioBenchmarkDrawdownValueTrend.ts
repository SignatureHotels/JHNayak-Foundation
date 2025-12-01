import { PortfolioBenchmarkDrawdownValueTrend } from '@ef-workspace/shared-utility';
import { portfolioQueries } from '../../api/portfolio';
import { usePortfolioQueryWithAutoRefresh } from '../../hooks/usePortfolioQueryWithAutoRefresh';

export const usePortfolioBenchmarkDrawdownValueTrend = (portfolioId: number) => {
  const query = portfolioQueries.benchmarkDrawdownTrend(portfolioId);
  return usePortfolioQueryWithAutoRefresh<PortfolioBenchmarkDrawdownValueTrend[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!portfolioId,
    }
  );
};

