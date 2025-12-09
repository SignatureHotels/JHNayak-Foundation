import { insightsQueries } from '../../api/insights';
import { useApiQuery } from '../../hooks/useApiQuery';
import { StockChartMetadata } from '../../api/insights/insights';

export const useStockChartMetadata = (
  ticker: string,
  enabled = true
) => {
  const query = insightsQueries.stockChartMetadata(ticker);
  return useApiQuery<StockChartMetadata | null>(
    query.queryKey,
    query.queryFn,
    true,
    {
      enabled: !!ticker && enabled,
      staleTime: 5 * 60 * 1000, // cache metadata for 5 minutes
    }
  );
};


