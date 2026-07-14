import { TwinCompanyRelationshipGroup } from '@ef-workspace/shared-utility';
import { digitalTwinQueries } from '../../api/digital-twin';
import { TwinRelationshipGroupsParams } from '../../api/digital-twin/digital-twin';
import { useApiQuery } from '../../hooks/useApiQuery';
import { ApiQueryOptions } from '../../utils/types';

export const useTwinRelationshipGroups = (
  ticker: string,
  params: TwinRelationshipGroupsParams = {},
  shouldFetchWhenInView = false,
  options?: ApiQueryOptions<TwinCompanyRelationshipGroup[], Error>
) => {
  const normalizedTicker = ticker.trim();
  const query = digitalTwinQueries.relationshipGroups(
    normalizedTicker,
    params
  );

  return useApiQuery<TwinCompanyRelationshipGroup[], Error>(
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
