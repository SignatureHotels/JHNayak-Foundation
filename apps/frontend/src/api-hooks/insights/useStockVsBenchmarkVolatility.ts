import { StockVsBenchmarkVolatility } from '@ef-workspace/shared-utility';
import { insightsQueries } from '../../api/insights';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useStockVsBenchmarkVolatility = (
  stockId: number,
  enabled = true
) => {
  const query = insightsQueries.stockVsBenchmarkVolatility(stockId);
  return useApiQuery<StockVsBenchmarkVolatility[]>(
    query.queryKey,
    query.queryFn,
    false, // Changed from true to false - fetch immediately, not wait for inView
    {
      enabled: !!stockId && enabled,
      staleTime: 5 * 60 * 1000, // Cache for 5 minutes
      gcTime: 10 * 60 * 1000, // Keep in cache for 10 minutes
    }
  );
};

