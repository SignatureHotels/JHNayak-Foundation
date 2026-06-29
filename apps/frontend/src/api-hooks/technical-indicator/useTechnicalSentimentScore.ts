import { TechnicalSentimentScore } from '@ef-workspace/shared-utility';
import { technicalIndicatorQueries } from '../../api/technical-indicator';
import { useApiQuery } from '../../hooks/useApiQuery';
import { ApiQueryOptions } from '../../utils/types';

export const useTechnicalSentimentScore = (
  stockId: number,
  days = 30,
  shouldFetchWhenInView = false,
  options?: ApiQueryOptions<TechnicalSentimentScore[], Error>
) => {
  const query = technicalIndicatorQueries.sentimentScore(stockId, days);
  return useApiQuery<TechnicalSentimentScore[], Error>(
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
