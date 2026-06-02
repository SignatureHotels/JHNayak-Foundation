import { EarningsCalendarQuery } from '@ef-workspace/shared-utility';

export const EARNINGS_QUERY_KEYS = {
  EARNINGS_CALENDAR: (params?: EarningsCalendarQuery) => [
    'earnings',
    'calendar',
    params?.from || null,
    params?.to || null,
    params?.symbol || null,
    params?.scope || null,
  ],
};
