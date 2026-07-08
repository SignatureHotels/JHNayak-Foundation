import { TechnicalAiNewsSummary } from '@ef-workspace/shared-utility';
import { technicalIndicatorQueries } from '../../api/technical-indicator';
import { useApiQuery } from '../../hooks/useApiQuery';
import { ApiQueryOptions } from '../../utils/types';

export const useAiNewsSummary = (
  stockId: number,
  options?: ApiQueryOptions<TechnicalAiNewsSummary | null, Error>
) => {
  const query = technicalIndicatorQueries.newsSummary(stockId);
  return useApiQuery<TechnicalAiNewsSummary | null, Error>(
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
