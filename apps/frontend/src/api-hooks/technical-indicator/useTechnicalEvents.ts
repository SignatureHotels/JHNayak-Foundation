import { TechnicalAiEvent } from '@ef-workspace/shared-utility';
import { technicalIndicatorQueries } from '../../api/technical-indicator';
import { useApiQuery } from '../../hooks/useApiQuery';
import { ApiQueryOptions } from '../../utils/types';

export const useTechnicalEvents = (
  stockId: number,
  limit = 1,
  options?: ApiQueryOptions<TechnicalAiEvent[], Error>
) => {
  const query = technicalIndicatorQueries.events(stockId, limit);
  return useApiQuery<TechnicalAiEvent[], Error>(
    query.queryKey,
    query.queryFn,
    false,
    {
      ...options,
      enabled:
        options?.enabled !== undefined ? options.enabled : !!stockId,
    }
  );
};
