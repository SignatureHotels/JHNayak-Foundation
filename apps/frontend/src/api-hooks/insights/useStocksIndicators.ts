import { StocksIndicators } from '@ef-workspace/shared-utility';
import { insightsQueries } from '../../api/insights';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useStocksIndicators = (
  stockId: number,
  enabled = true
) => {
  const query = insightsQueries.stocksIndicators(stockId);
  return useApiQuery<StocksIndicators[]>(
    query.queryKey,
    query.queryFn,
    true,
    {
      enabled: !!stockId && enabled,
    }
  );
};

