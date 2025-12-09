import { StocksEvents } from '@ef-workspace/shared-utility';
import { insightsQueries } from '../../api/insights';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useStocksEvents = (
  stockId: number,
  enabled = true
) => {
  const query = insightsQueries.stocksEvents(stockId);
  return useApiQuery<StocksEvents[]>(
    query.queryKey,
    query.queryFn,
    true,
    {
      enabled: !!stockId && enabled,
    }
  );
};

