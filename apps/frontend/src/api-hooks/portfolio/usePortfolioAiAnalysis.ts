import { PortfolioAiAnalysis } from '@ef-workspace/shared-utility';
import { portfolioQueries } from '../../api/portfolio';
import { useApiQuery } from '../../hooks/useApiQuery';

export const usePortfolioAiAnalysis = (
  portfolioId: number,
  shouldFetchWhenInView = false
) => {
  const query = portfolioQueries.aiAnalysis(portfolioId);
  return useApiQuery<PortfolioAiAnalysis[]>(
    query.queryKey,
    query.queryFn,
    shouldFetchWhenInView,
    {
      enabled: !!portfolioId,
    }
  );
};

