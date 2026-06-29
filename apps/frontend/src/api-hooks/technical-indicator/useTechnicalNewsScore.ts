import { TechnicalNewsScore } from '@ef-workspace/shared-utility';
import { technicalIndicatorQueries } from '../../api/technical-indicator';
import { useApiQuery } from '../../hooks/useApiQuery';
import { ApiQueryOptions } from '../../utils/types';

export const useTechnicalNewsScore = (
  stockId: number,
  days = 30,
  shouldFetchWhenInView = false,
  options?: ApiQueryOptions<TechnicalNewsScore[], Error>
) => {
  const query = technicalIndicatorQueries.newsScore(stockId, days);
  return useApiQuery<TechnicalNewsScore[], Error>(
    query.queryKey,
    query.queryFn,
    shouldFetchWhenInView,
    {
      ...options,
      enabled:
        options?.enabled !== undefined ? options.enabled : !!stockId,
    }
  );
};
