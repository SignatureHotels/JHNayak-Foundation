import { TwinGraphNode } from '@ef-workspace/shared-utility';
import { digitalTwinQueries } from '../../api/digital-twin';
import { useApiQuery } from '../../hooks/useApiQuery';
import { ApiQueryOptions } from '../../utils/types';

export const useTwinGraphNodes = (
  ticker: string,
  nodeType?: string,
  limit = 500,
  shouldFetchWhenInView = false,
  options?: ApiQueryOptions<TwinGraphNode[], Error>
) => {
  const normalizedTicker = ticker.trim();
  const query = digitalTwinQueries.graphNodes(
    normalizedTicker,
    nodeType,
    limit
  );

  return useApiQuery<TwinGraphNode[], Error>(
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
