import { insightsQueries } from '../../api/insights';
import { useApiQuery } from '../../hooks/useApiQuery';
import { StockChartMetadata } from '../../api/insights/insights';

export const useStockChartMetadata = (
  ticker: string,
  enabled = true,
  shouldFetchWhenInView = false
) => {
  const query = insightsQueries.stockChartMetadata(ticker);
  return useApiQuery<StockChartMetadata | null>(
    query.queryKey,
    query.queryFn,
    shouldFetchWhenInView,
    {
      enabled: !!ticker && enabled,
    }
  );
};


