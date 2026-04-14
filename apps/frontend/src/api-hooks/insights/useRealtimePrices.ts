import { insightsQueries } from '../../api/insights';
import { useApiQuery } from '../../hooks/useApiQuery';
import { RealTimePriceRecord } from '../../api/insights/insights';

export const useRealtimePrices = (
  symbols: string[],
  enabled = true
) => {
  const query = insightsQueries.realtimePrices(symbols);
  return useApiQuery<Record<string, RealTimePriceRecord[]>>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: symbols.length > 0 && enabled,
      refetchInterval: 60_000, // 1 minute polling
      refetchIntervalInBackground: true,
      staleTime: 30_000, // 30 seconds stale time for instant navigation
      placeholderData: (prev) => prev, // Keep previous data during background refreshes
    }
  );
};


