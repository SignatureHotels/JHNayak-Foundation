import { TwinLatestRun } from '@ef-workspace/shared-utility';
import { digitalTwinQueries } from '../../api/digital-twin';
import { useApiQuery } from '../../hooks/useApiQuery';
import { ApiQueryOptions } from '../../utils/types';

export const useTwinLatestRun = (
  ticker: string,
  shouldFetchWhenInView = false,
  options?: ApiQueryOptions<TwinLatestRun | null, Error>
) => {
  const normalizedTicker = ticker.trim();
  const query = digitalTwinQueries.latestRun(normalizedTicker);

  return useApiQuery<TwinLatestRun | null, Error>(
    query.queryKey,
    query.queryFn,
    shouldFetchWhenInView,
    {
      ...options,
      enabled:
        options?.enabled !== undefined
          ? options.enabled
          : !!normalizedTicker,
    }
  );
};
