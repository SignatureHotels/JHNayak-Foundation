import { TwinTruthSearchResult } from '@ef-workspace/shared-utility';
import { digitalTwinQueries } from '../../api/digital-twin';
import { TwinEvidenceSearchParams } from '../../api/digital-twin/digital-twin';
import { useApiQuery } from '../../hooks/useApiQuery';
import { ApiQueryOptions } from '../../utils/types';

export const useTwinEvidenceSearch = (
  ticker: string,
  query: string,
  params: TwinEvidenceSearchParams = {},
  shouldFetchWhenInView = false,
  options?: ApiQueryOptions<TwinTruthSearchResult[], Error>
) => {
  const normalizedTicker = ticker.trim();
  const normalizedQuery = query.trim();
  const searchQuery = digitalTwinQueries.evidenceSearch(
    normalizedTicker,
    normalizedQuery,
    params
  );

  return useApiQuery<TwinTruthSearchResult[], Error>(
    searchQuery.queryKey,
    searchQuery.queryFn,
    shouldFetchWhenInView,
    {
      ...options,
      enabled:
        options?.enabled !== undefined
          ? options.enabled
          : !!normalizedTicker && !!normalizedQuery,
    }
  );
};
