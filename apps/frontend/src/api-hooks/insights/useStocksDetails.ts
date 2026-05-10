import { StocksDetails } from '@ef-workspace/shared-utility';
import { insightsQueries } from '../../api/insights';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useStocksDetails = (
  ticker: string,
  enabled = true
) => {
  const query = insightsQueries.stocksDetails(ticker);
  return useApiQuery<StocksDetails | null>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!ticker && enabled,
    }
  );
};

