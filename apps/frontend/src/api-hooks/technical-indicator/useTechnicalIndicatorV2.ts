import { TechnicalIndicatorV2 } from '@ef-workspace/shared-utility';
import { technicalIndicatorQueries } from '../../api/technical-indicator';
import { useApiQuery } from '../../hooks/useApiQuery';
import { ApiQueryOptions } from '../../utils/types';

export const useTechnicalIndicatorV2 = (
  stockId: number,
  days = 30,
  shouldFetchWhenInView = false,
  options?: ApiQueryOptions<TechnicalIndicatorV2[], Error>
) => {
  const query = technicalIndicatorQueries.indicatorV2(stockId, days);
  return useApiQuery<TechnicalIndicatorV2[], Error>(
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
