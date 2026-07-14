import { TwinGraphEdge } from '@ef-workspace/shared-utility';
import {
  digitalTwinQueries,
} from '../../api/digital-twin';
import { TwinGraphEdgesParams } from '../../api/digital-twin/digital-twin';
import { useApiQuery } from '../../hooks/useApiQuery';
import { ApiQueryOptions } from '../../utils/types';

export const useTwinGraphEdges = (
  ticker: string,
  params: TwinGraphEdgesParams = {},
  shouldFetchWhenInView = false,
  options?: ApiQueryOptions<TwinGraphEdge[], Error>
) => {
  const normalizedTicker = ticker.trim();
  const query = digitalTwinQueries.graphEdges(normalizedTicker, params);

  return useApiQuery<TwinGraphEdge[], Error>(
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
