import { insightsQueries } from '../../api/insights';
import { useApiQuery } from '../../hooks/useApiQuery';
import { RealTimePriceRecord } from '../../api/insights/insights';

export type RealtimePricesPollOptions = {
  refetchInterval?: number | false;
  refetchIntervalInBackground?: boolean;
  staleTime?: number;
};

export const useRealtimePrices = (
  symbols: string[],
  enabled = true,
  pollOptions?: RealtimePricesPollOptions,
  shouldFetchWhenInView = false
) => {
  const query = insightsQueries.realtimePrices(symbols);
  return useApiQuery<Record<string, RealTimePriceRecord[]>>(
    query.queryKey,
    query.queryFn,
    shouldFetchWhenInView,
    {
      enabled: symbols.length > 0 && enabled,
      refetchInterval: pollOptions?.refetchInterval ?? 60_000,
      refetchIntervalInBackground:
        pollOptions?.refetchIntervalInBackground ?? true,
      staleTime: pollOptions?.staleTime ?? 5 * 60 * 1000,
    }
  );
};

