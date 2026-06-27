import { TechnicalAlphaScore } from '@ef-workspace/shared-utility';
import { technicalIndicatorQueries } from '../../api/technical-indicator';
import { useApiQuery } from '../../hooks/useApiQuery';
import { ApiQueryOptions } from '../../utils/types';

export const useAlphaScore = (
  stockId: number,
  options?: ApiQueryOptions<TechnicalAlphaScore | null, Error>
) => {
  const query = technicalIndicatorQueries.alphaScore(stockId);
  return useApiQuery<TechnicalAlphaScore | null, Error>(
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
