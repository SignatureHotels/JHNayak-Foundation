import { PortfolioBenchmarkDrawdownValueTrend } from '@ef-workspace/shared-utility';
import { portfolioQueries } from '../../api/portfolio';
import { useApiQuery } from '../../hooks/useApiQuery';

export const usePortfolioBenchmarkDrawdownValueTrend = (portfolioId: number) => {
  const query = portfolioQueries.benchmarkDrawdownTrend(portfolioId);
  return useApiQuery<PortfolioBenchmarkDrawdownValueTrend[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!portfolioId,
    }
  );
};

