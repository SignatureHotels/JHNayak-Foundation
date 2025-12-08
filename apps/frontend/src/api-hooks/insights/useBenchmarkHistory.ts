import { BenchmarkHistory } from '@ef-workspace/shared-utility';
import { insightsQueries } from '../../api/insights';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useBenchmarkHistory = (
  benchmarkId: number,
  enabled = true
) => {
  const query = insightsQueries.benchmarkHistory(benchmarkId);
  return useApiQuery<BenchmarkHistory[]>(
    query.queryKey,
    query.queryFn,
    true,
    {
      enabled: !!benchmarkId && enabled,
    }
  );
};

