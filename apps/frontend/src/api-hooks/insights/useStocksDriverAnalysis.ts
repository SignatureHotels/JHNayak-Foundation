import { StocksDriverAnalysis } from '@ef-workspace/shared-utility';
import { insightsQueries } from '../../api/insights';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useStocksDriverAnalysis = (
  stockId: number,
  enabled = true
) => {
  const query = insightsQueries.stocksDriverAnalysis(stockId);
  return useApiQuery<StocksDriverAnalysis[]>(
    query.queryKey,
    query.queryFn,
    true,
    {
      enabled: !!stockId && enabled,
    }
  );
};

