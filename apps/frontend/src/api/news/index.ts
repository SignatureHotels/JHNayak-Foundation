import { AxiosInstance } from 'axios';
import {
  getMarketNewsFeed,
  getPortfolioNewsFeed,
  getStockNewsFeed,
} from './news';

export const newsQueries = {
  stockFeed: (
    stockId: number,
    options?: Parameters<typeof getStockNewsFeed>[2]
  ) => ({
    queryKey: [
      'news',
      'stock',
      stockId,
      options?.limit,
      options?.kind,
      options?.startDate,
      options?.endDate,
      options?.search,
      options?.includeTotal,
    ] as const,
    queryFn: (apiClient: AxiosInstance) =>
      getStockNewsFeed(apiClient, stockId, options),
  }),
  portfolioFeed: (
    portfolioId: number,
    limit?: number,
    offset?: number,
    sectors?: string[],
    sentiments?: string[],
    sourceTypes?: string[]
  ) => ({
    queryKey: [
      'news',
      'portfolio',
      portfolioId,
      limit,
      offset,
      (sectors || []).join('|'),
      (sentiments || []).join('|'),
      (sourceTypes || []).join('|'),
    ] as const,
    queryFn: (apiClient: AxiosInstance) =>
      getPortfolioNewsFeed(
        apiClient,
        portfolioId,
        limit,
        offset,
        sectors,
        sentiments,
        sourceTypes
      ),
  }),
  marketFeed: (
    country?: string,
    limit?: number,
    offset?: number,
    sectors?: string[],
    sentiments?: string[],
    sourceTypes?: string[]
  ) => ({
    queryKey: [
      'news',
      'market',
      country,
      limit,
      offset,
      (sectors || []).join('|'),
      (sentiments || []).join('|'),
      (sourceTypes || []).join('|'),
    ] as const,
    queryFn: (apiClient: AxiosInstance) =>
      getMarketNewsFeed(
        apiClient,
        country,
        limit,
        offset,
        sectors,
        sentiments,
        sourceTypes
      ),
  }),
};

export * from './news';
