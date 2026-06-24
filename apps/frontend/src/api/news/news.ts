import { AxiosInstance } from 'axios';
import {
  NewsFeedKindParam,
  NewsFeedPaginated,
} from '@ef-workspace/shared-utility';

export const getStockNewsFeed = async (
  apiClient: AxiosInstance,
  stockId: number,
  options?: {
    limit?: number;
    offset?: number;
    kind?: NewsFeedKindParam;
    startDate?: string;
    endDate?: string;
    search?: string;
    includeTotal?: boolean;
  }
): Promise<NewsFeedPaginated> => {
  const { limit, offset, kind, startDate, endDate, search, includeTotal } =
    options ?? {};
  const response = await apiClient.get<NewsFeedPaginated>(
    `/news/stock/${stockId}`,
    {
      params: {
        ...(limit != null ? { limit } : {}),
        ...(offset != null ? { offset } : {}),
        ...(kind != null ? { kind } : {}),
        ...(startDate != null && startDate !== '' ? { startDate } : {}),
        ...(endDate != null && endDate !== '' ? { endDate } : {}),
        ...(search != null && search !== '' ? { search } : {}),
        ...(includeTotal === true ? { includeTotal: true } : {}),
      },
    }
  );
  return response.data;
};

export const getPortfolioNewsFeed = async (
  apiClient: AxiosInstance,
  portfolioId: number,
  limit?: number,
  offset?: number,
  sectors?: string[],
  sentiments?: string[],
  sourceTypes?: string[]
): Promise<NewsFeedPaginated> => {
  const response = await apiClient.get<NewsFeedPaginated>(
    `/news/portfolio/${portfolioId}`,
    {
      params: {
        limit,
        offset,
        sector_filters: sectors?.join(','),
        sentiment_filters: sentiments?.join(','),
        source_type_filters: sourceTypes?.join(','),
      },
    }
  );
  return response.data;
};

export const getMarketNewsFeed = async (
  apiClient: AxiosInstance,
  country?: string,
  limit?: number,
  offset?: number,
  sectors?: string[],
  sentiments?: string[],
  sourceTypes?: string[]
): Promise<NewsFeedPaginated> => {
  const response = await apiClient.get<NewsFeedPaginated>('/news/market', {
    params: {
      country,
      limit,
      offset,
      sector_filters: sectors?.join(','),
      sentiment_filters: sentiments?.join(','),
      source_type_filters: sourceTypes?.join(','),
    },
  });
  return response.data;
};
