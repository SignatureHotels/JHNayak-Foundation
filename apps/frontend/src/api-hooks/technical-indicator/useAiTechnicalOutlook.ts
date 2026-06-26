import { TechnicalAiOutlook } from '@ef-workspace/shared-utility';
import { technicalIndicatorQueries } from '../../api/technical-indicator';
import { useApiQuery } from '../../hooks/useApiQuery';
import { ApiQueryOptions } from '../../utils/types';

export const useAiTechnicalOutlook = (
  stockId: number,
  timeframe = '1D',
  options?: ApiQueryOptions<TechnicalAiOutlook | null, Error>
) => {
  const query = technicalIndicatorQueries.aiTechnicalOutlook(stockId, timeframe);
  return useApiQuery<TechnicalAiOutlook | null, Error>(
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
