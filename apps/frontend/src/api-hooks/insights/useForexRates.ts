import { ForexRates } from '@ef-workspace/shared-utility';
import { insightsQueries } from '../../api/insights';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useForexRates = (enabled = true) => {
  const query = insightsQueries.forexRates();
  return useApiQuery<ForexRates[]>(
    query.queryKey,
    query.queryFn,
    true,
    {
      enabled,
    }
  );
};

