import { PortfolioBenchmarkDrawdownValueTrend } from '@ef-workspace/shared-utility';
import { portfolioQueries } from '../../api/portfolio';
import { useApiQuery } from '../../hooks/useApiQuery';

export const usePortfolioBenchmarkDrawdownValueTrend = (
  portfolioId: number,
  days: number = 90
) => {
  const query = portfolioQueries.benchmarkDrawdownTrend(portfolioId, days);
  return useApiQuery<PortfolioBenchmarkDrawdownValueTrend[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!portfolioId,
      staleTime: 300000, // 5 minutes
    }
  );
};

