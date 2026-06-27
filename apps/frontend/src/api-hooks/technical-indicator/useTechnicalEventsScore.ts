import { TechnicalEventsScore } from '@ef-workspace/shared-utility';
import { technicalIndicatorQueries } from '../../api/technical-indicator';
import { useApiQuery } from '../../hooks/useApiQuery';
import { ApiQueryOptions } from '../../utils/types';

export const useTechnicalEventsScore = (
  stockId: number,
  days = 30,
  options?: ApiQueryOptions<TechnicalEventsScore[], Error>
) => {
  const query = technicalIndicatorQueries.eventsScore(stockId, days);
  return useApiQuery<TechnicalEventsScore[], Error>(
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
