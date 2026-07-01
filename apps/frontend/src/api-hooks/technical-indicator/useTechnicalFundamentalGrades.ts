import { TechnicalFundamentalGrade } from '@ef-workspace/shared-utility';
import { technicalIndicatorQueries } from '../../api/technical-indicator';
import { useApiQuery } from '../../hooks/useApiQuery';
import { ApiQueryOptions } from '../../utils/types';

export const useTechnicalFundamentalGrades = (
  stockId: number,
  days = 30,
  shouldFetchWhenInView = false,
  options?: ApiQueryOptions<TechnicalFundamentalGrade[], Error>
) => {
  const query = technicalIndicatorQueries.fundamentalGrades(stockId, days);
  return useApiQuery<TechnicalFundamentalGrade[], Error>(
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
