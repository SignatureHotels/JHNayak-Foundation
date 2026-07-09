import { TechnicalIndicatorAnalysis } from '@ef-workspace/shared-utility';
import { technicalIndicatorQueries } from '../../api/technical-indicator';
import { useApiQuery } from '../../hooks/useApiQuery';
import { ApiQueryOptions } from '../../utils/types';

export const useTechnicalIndicatorAnalysis = (
  stockId: number,
  shouldFetchWhenInView = false,
  options?: ApiQueryOptions<TechnicalIndicatorAnalysis[], Error>,
  days?: number,
  metric?: string
) => {
  const query = technicalIndicatorQueries.indicatorAnalysis(
    stockId,
    days,
    metric
  );
  return useApiQuery<TechnicalIndicatorAnalysis[], Error>(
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
