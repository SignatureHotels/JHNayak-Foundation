import { TwinCompanySuggestedQuestion } from '@ef-workspace/shared-utility';
import { digitalTwinQueries } from '../../api/digital-twin';
import { TwinSuggestedQuestionsParams } from '../../api/digital-twin/digital-twin';
import { useApiQuery } from '../../hooks/useApiQuery';
import { ApiQueryOptions } from '../../utils/types';

export const useTwinSuggestedQuestions = (
  ticker: string,
  params: TwinSuggestedQuestionsParams = {},
  shouldFetchWhenInView = false,
  options?: ApiQueryOptions<TwinCompanySuggestedQuestion[], Error>
) => {
  const normalizedTicker = ticker.trim();
  const query = digitalTwinQueries.suggestedQuestions(
    normalizedTicker,
    params
  );

  return useApiQuery<TwinCompanySuggestedQuestion[], Error>(
    query.queryKey,
    query.queryFn,
    shouldFetchWhenInView,
    {
      ...options,
      enabled:
        options?.enabled !== undefined
          ? options.enabled
          : !!normalizedTicker,
    }
  );
};
