import { EnhancedCompositeSignal } from '@ef-workspace/shared-utility';
import { technicalIndicatorQueries } from '../../api/technical-indicator';
import { useApiQuery } from '../../hooks/useApiQuery';
import { ApiQueryOptions } from '../../utils/types';

export const useEnhancedCompositeSignals = (
  stockId: number,
  timeframe = '1D',
  limit = 10,
  shouldFetchWhenInView = false,
  options?: ApiQueryOptions<EnhancedCompositeSignal[], Error>
) => {
  const query = technicalIndicatorQueries.enhancedCompositeSignals(
    stockId,
    timeframe,
    limit
  );
  return useApiQuery<EnhancedCompositeSignal[], Error>(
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
