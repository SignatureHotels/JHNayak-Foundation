import {
  EarningsCalendarQuery,
  EarningsCalendarResponse,
} from '@ef-workspace/shared-utility';
import { earningsQueries } from '../../api/earnings';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useEarningsCalendar = (params?: EarningsCalendarQuery) => {
  const query = earningsQueries.calendar(params);

  return useApiQuery<EarningsCalendarResponse>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: true,
      staleTime: 5 * 60 * 1000,
      gcTime: 30 * 60 * 1000,
      refetchOnWindowFocus: false,
    }
  );
};
