import { StocksUpcomingEvents } from '@ef-workspace/shared-utility';
import { insightsQueries } from '../../api/insights';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useStocksUpcomingEvents = (
  stockId: number,
  enabled = true
) => {
  const query = insightsQueries.stocksUpcomingEvents(stockId);
  return useApiQuery<StocksUpcomingEvents[]>(
    query.queryKey,
    query.queryFn,
    true,
    {
      enabled: !!stockId && enabled,
    }
  );
};

