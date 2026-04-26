import { insightsQueries } from '../../api/insights';
import { useApiQuery } from '../../hooks/useApiQuery';
import { HistoricalEodRecord } from '../../api/insights/insights';

export const useHistoricalPriceEod = (
  symbols: string[],
  days?: number,
  enabled = true,
  options?: { staleTime?: number }
) => {
  const query = insightsQueries.historicalPriceEod(symbols, days);
  return useApiQuery<Record<string, HistoricalEodRecord[]>>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: symbols.length > 0 && enabled,
      staleTime: options?.staleTime ?? 5 * 60_000,
      placeholderData: (prev) => prev,
    }
  );
};


