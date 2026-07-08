import { insightsQueries } from '../../api/insights';
import {
  PRICE_DATA_GC_TIME_MS,
  PRICE_DATA_STALE_TIME_MS,
} from '../../app/portfolio/utils/equityMarketSession';
import { useApiQuery } from '../../hooks/useApiQuery';
import { HistoricalEodRecord } from '../../api/insights/insights';

export const useHistoricalPriceEod = (
  symbols: string[],
  days?: number,
  enabled = true,
  shouldFetchWhenInView = false
) => {
  const query = insightsQueries.historicalPriceEod(symbols, days);
  return useApiQuery<Record<string, HistoricalEodRecord[]>>(
    query.queryKey,
    query.queryFn,
    shouldFetchWhenInView,
    {
      enabled: symbols.length > 0 && enabled,
      staleTime: PRICE_DATA_STALE_TIME_MS,
      gcTime: PRICE_DATA_GC_TIME_MS,
      refetchOnMount: 'always',
    }
  );
};
