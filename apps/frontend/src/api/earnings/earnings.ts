import { AxiosInstance } from 'axios';
import {
  EarningsCalendarQuery,
  EarningsCalendarResponse,
} from '@ef-workspace/shared-utility';

export const getEarningsCalendar = async (
  apiClient: AxiosInstance,
  params?: EarningsCalendarQuery
): Promise<EarningsCalendarResponse> => {
  const response = await apiClient.get<EarningsCalendarResponse>(
    '/earnings/calendar',
    {
      params,
    }
  );
  return response.data;
};
