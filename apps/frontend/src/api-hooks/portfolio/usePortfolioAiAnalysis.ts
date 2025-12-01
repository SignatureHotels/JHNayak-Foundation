import { PortfolioAiAnalysis } from '@ef-workspace/shared-utility';
import { portfolioQueries } from '../../api/portfolio';
import { usePortfolioQueryWithAutoRefresh } from '../../hooks/usePortfolioQueryWithAutoRefresh';

export const usePortfolioAiAnalysis = (portfolioId: number) => {
  const query = portfolioQueries.aiAnalysis(portfolioId);
  return usePortfolioQueryWithAutoRefresh<PortfolioAiAnalysis[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!portfolioId,
    }
  );
};

