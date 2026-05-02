import { PortfolioBenchmarkDrawdownValueTrend } from '@ef-workspace/shared-utility';
import { portfolioQueries } from '../../api/portfolio';
import { useApiQuery } from '../../hooks/useApiQuery';

export const usePortfolioBenchmarkDrawdownValueTrend = (
  portfolioId: number,
  days: number = 90,
  shouldFetchWhenInView = false,
  options?: { enabled?: boolean; userId?: number }
) => {
  const query = portfolioQueries.benchmarkDrawdownTrend(
    portfolioId,
    days,
    options?.userId
  );
  return useApiQuery<PortfolioBenchmarkDrawdownValueTrend[]>(
    query.queryKey,
    query.queryFn,
    shouldFetchWhenInView,
    {
      enabled: options?.enabled !== undefined ? options.enabled : !!portfolioId,
      staleTime: 300000, // 5 minutes
    }
  );
};

