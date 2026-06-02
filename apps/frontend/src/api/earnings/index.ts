import { AxiosInstance } from 'axios';
import { EarningsCalendarQuery } from '@ef-workspace/shared-utility';
import { getEarningsCalendar } from './earnings';
import { EARNINGS_QUERY_KEYS } from './query-constants';

export const earningsQueries = {
  calendar: (params?: EarningsCalendarQuery) => ({
    queryKey: EARNINGS_QUERY_KEYS.EARNINGS_CALENDAR(params),
    queryFn: (apiClient: AxiosInstance) => getEarningsCalendar(apiClient, params),
  }),
};

export { getEarningsCalendar };
export { EARNINGS_QUERY_KEYS };
