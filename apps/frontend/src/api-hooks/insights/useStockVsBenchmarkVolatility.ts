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
    true,
    {
      enabled: !!stockId && enabled,
    }
  );
};

