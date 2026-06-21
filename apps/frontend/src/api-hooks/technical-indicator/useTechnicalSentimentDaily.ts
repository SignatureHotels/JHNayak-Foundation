import { TechnicalSentimentDaily } from '@ef-workspace/shared-utility';
import { technicalIndicatorQueries } from '../../api/technical-indicator';
import { useApiQuery } from '../../hooks/useApiQuery';
import { ApiQueryOptions } from '../../utils/types';

export const useTechnicalSentimentDaily = (
  stockId: number,
  days = 30,
  options?: ApiQueryOptions<TechnicalSentimentDaily[], Error>
) => {
  const query = technicalIndicatorQueries.sentimentDaily(stockId, days);
  return useApiQuery<TechnicalSentimentDaily[], Error>(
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
