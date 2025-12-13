import { StocksInsightsAiSummary } from '@ef-workspace/shared-utility';
import { insightsQueries } from '../../api/insights';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useStocksInsightsAiSummary = (
  stockId: number,
  enabled = true
) => {
  const query = insightsQueries.stocksInsightsAiSummary(stockId);
  return useApiQuery<StocksInsightsAiSummary | null>(
    query.queryKey,
    query.queryFn,
    true,
    {
      enabled: !!stockId && enabled,
    }
  );
};

