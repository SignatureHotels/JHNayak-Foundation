import { insightsQueries } from '../../api/insights';
import {
  PRICE_DATA_GC_TIME_MS,
  PRICE_DATA_STALE_TIME_MS,
} from '../../app/portfolio/utils/equityMarketSession';
import { useApiQuery } from '../../hooks/useApiQuery';
import { RealTimePriceRecord } from '../../api/insights/insights';

export type RealtimePricesPollOptions = {
  refetchInterval?: number | false;
  refetchIntervalInBackground?: boolean;
  staleTime?: number;
  gcTime?: number;
};

export const useRealtimePrices = (
  symbols: string[],
  enabled = true,
  pollOptions?: RealtimePricesPollOptions,
  shouldFetchWhenInView = false
) => {
  const queryEnabled = symbols.length > 0 && enabled;
  const query = insightsQueries.realtimePrices(symbols);
  const result = useApiQuery<Record<string, RealTimePriceRecord[]>>(
    query.queryKey,
    query.queryFn,
    shouldFetchWhenInView,
    {
      enabled: queryEnabled,
      refetchInterval: pollOptions?.refetchInterval ?? 60_000,
      refetchIntervalInBackground:
        pollOptions?.refetchIntervalInBackground ?? true,
      staleTime: pollOptions?.staleTime ?? PRICE_DATA_STALE_TIME_MS,
      gcTime: pollOptions?.gcTime ?? PRICE_DATA_GC_TIME_MS,
      refetchOnMount: 'always',
    }
  );

  // When polling stops (market closed), do not surface cached 1-min bars.
  return {
    ...result,
    data: queryEnabled ? result.data : undefined,
  };
};
