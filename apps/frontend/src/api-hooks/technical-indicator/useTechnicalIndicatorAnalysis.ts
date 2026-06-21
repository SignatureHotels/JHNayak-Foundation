import { TechnicalIndicatorAnalysis } from '@ef-workspace/shared-utility';
import { technicalIndicatorQueries } from '../../api/technical-indicator';
import { useApiQuery } from '../../hooks/useApiQuery';
import { ApiQueryOptions } from '../../utils/types';

export const useTechnicalIndicatorAnalysis = (
  stockId: number,
  options?: ApiQueryOptions<TechnicalIndicatorAnalysis[], Error>
) => {
  const query = technicalIndicatorQueries.indicatorAnalysis(stockId);
  return useApiQuery<TechnicalIndicatorAnalysis[], Error>(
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
