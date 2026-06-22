import { AxiosInstance } from 'axios';
import {
  PortfolioSectorWiseStocksAllocation,
  PortfolioStocksMarketNewsPaginated,
  PortfolioStocksMarketAlertsPaginated,
  PortfolioStocksUpcomingEarnings,
  PortfolioBenchmarkDrawdownValueTrend,
  PortfolioSummary,
  MarketSummary,
  PortfolioAiAnalysis,
  MarketAiAnalysis,
  PortfolioStocksEvents,
  PortfolioStocksDetails,
  StockMetricsDetails,
  IndustryAverageMetricValues,
  UpdatePortfolioStockQuantityRequest,
  UpdatePortfolioStockQuantityResponse,
  UpdatePortfolioStockActionRequest,
  UpdatePortfolioStockActionResponse,
  UpdatePortfolioStockPriorityRequest,
  UpdatePortfolioStockPriorityResponse,
  PortfolioStockFlag,
  UserPortfolio,
  CreatePortfolioRequest,
  UpdatePortfolioRequest,
  TickerSearch,
  IngestionTriggerRequest,
  IngestionTriggerResponse,
  StockIngestionJobProgress,
} from '@ef-workspace/shared-utility';

export const createPortfolio = async (
  apiClient: AxiosInstance,
  request: CreatePortfolioRequest
): Promise<any> => {
  const response = await apiClient.post('/portfolio/create', request);
  return response.data;
};

export const updatePortfolio = async (
  apiClient: AxiosInstance,
  id: number,
  request: UpdatePortfolioRequest
): Promise<any> => {
  const response = await apiClient.put(
    `/portfolio/edit-portfolio/${id}`,
    request
  );
  return response.data;
};

export const addStocksToPortfolio = async (
  apiClient: AxiosInstance,
  id: number,
  request: {
    tickers: string[];
    catalog_ids?: string[];
    canonical_tickers?: string[];
  }
): Promise<any> => {
  const response = await apiClient.post(`/portfolio/add-stocks/${id}`, request);
  return response.data;
};

export const getGlobalWatchlist = async (
  apiClient: AxiosInstance,
  userId: number,
  country?: string
): Promise<PortfolioStocksDetails[]> => {
  const response = await apiClient.get<PortfolioStocksDetails[]>(
    `/portfolio/global-watchlist/${userId}`,
    {
      params: { country },
    }
  );
  return response.data;
};

export const getUserPortfolios = async (
  apiClient: AxiosInstance,
  userId: number
): Promise<UserPortfolio[]> => {
  const response = await apiClient.get<UserPortfolio[]>(
    `/portfolio/user/${userId}`
  );
  return response.data;
};

export const getActiveMarkets = async (
  apiClient: AxiosInstance,
  userId: number
): Promise<string[]> => {
  const response = await apiClient.get<string[]>(
    `/portfolio/active-markets/${userId}`
  );
  return response.data;
};

export const getPortfolioNews = async (
  apiClient: AxiosInstance,
  portfolioId: number,
  limit?: number,
  offset?: number,
  sectors?: string[],
  sentiments?: string[],
  sourceTypes?: string[]
): Promise<PortfolioStocksMarketNewsPaginated> => {
  const response = await apiClient.get<PortfolioStocksMarketNewsPaginated>(
    `/portfolio/news/${portfolioId}`,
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

export const getPortfolioSectorWiseAllocation = async (
  apiClient: AxiosInstance,
  portfolioId: number
): Promise<PortfolioSectorWiseStocksAllocation[]> => {
  const response = await apiClient.get<PortfolioSectorWiseStocksAllocation[]>(
    `/portfolio/sector-wise-allocation/${portfolioId}`
  );
  return response.data;
};

export const getPortfolioSummary = async (
  apiClient: AxiosInstance,
  portfolioId: number
): Promise<PortfolioSummary[]> => {
  const response = await apiClient.get<PortfolioSummary[]>(
    `/portfolio/summary/${portfolioId}`
  );
  return response.data;
};

export const getMarketSummary = async (
  apiClient: AxiosInstance,
  countryName: string
): Promise<MarketSummary[]> => {
  const response = await apiClient.get<MarketSummary[]>(
    `/portfolio/market-summary/${encodeURIComponent(countryName)}`
  );
  return response.data;
};

export const getPortfolioAlerts = async (
  apiClient: AxiosInstance,
  portfolioId: number,
  limit?: number,
  offset?: number,
  sectors?: string[],
  sentiments?: string[]
): Promise<PortfolioStocksMarketAlertsPaginated> => {
  const response = await apiClient.get<PortfolioStocksMarketAlertsPaginated>(
    `/portfolio/alerts/${portfolioId}`,
    {
      params: {
        limit,
        offset,
        sector_filters: sectors?.join(','),
        sentiment_filters: sentiments?.join(','),
      },
    }
  );
  return response.data;
};

export const getPortfolioUpcomingEarnings = async (
  apiClient: AxiosInstance,
  portfolioId: number,
  sectors?: string[],
  sentiments?: string[]
): Promise<PortfolioStocksUpcomingEarnings[]> => {
  const response = await apiClient.get<PortfolioStocksUpcomingEarnings[]>(
    `/portfolio/upcoming-earnings/${portfolioId}`,
    {
      params: {
        sector_filters: sectors?.join(','),
        sentiment_filters: sentiments?.join(','),
      },
    }
  );
  return response.data;
};

export const getPortfolioBenchmarkDrawdownValueTrend = async (
  apiClient: AxiosInstance,
  portfolioId: number,
  days = 90
): Promise<PortfolioBenchmarkDrawdownValueTrend[]> => {
  const response = await apiClient.get<PortfolioBenchmarkDrawdownValueTrend[]>(
    `/portfolio/benchmark-drawdown-trend/${portfolioId}`,
    { params: { days } }
  );
  return response.data;
};

export const getPortfolioAiAnalysis = async (
  apiClient: AxiosInstance,
  portfolioId: number
): Promise<PortfolioAiAnalysis[]> => {
  const response = await apiClient.get<PortfolioAiAnalysis[]>(
    `/portfolio/ai-analysis/${portfolioId}`
  );
  return response.data;
};

export const getMarketAiAnalysis = async (
  apiClient: AxiosInstance,
  marketName: string
): Promise<MarketAiAnalysis[]> => {
  const response = await apiClient.get<MarketAiAnalysis[]>(
    `/portfolio/market-ai-analysis/${encodeURIComponent(marketName)}`
  );
  return response.data;
};

export const getPortfolioStocksEvents = async (
  apiClient: AxiosInstance,
  portfolioId: number
): Promise<PortfolioStocksEvents[]> => {
  const response = await apiClient.get<PortfolioStocksEvents[]>(
    `/portfolio/stocks-events/${portfolioId}`
  );
  return response.data;
};

export const getPortfolioHoldingsIdentifiers = async (
  apiClient: AxiosInstance,
  portfolioId: number
): Promise<{ ticker: string; canonical_ticker: string | null }[]> => {
  const response = await apiClient.get<
    { ticker: string; canonical_ticker: string | null }[]
  >(`/portfolio/holdings-identifiers/${portfolioId}`);
  return response.data;
};

export const getPortfolioSoftDeletedHoldingsIdentifiers = async (
  apiClient: AxiosInstance,
  portfolioId: number
): Promise<{ ticker: string; canonical_ticker: string | null }[]> => {
  const response = await apiClient.get<
    { ticker: string; canonical_ticker: string | null }[]
  >(`/portfolio/deleted-holdings-identifiers/${portfolioId}`);
  return response.data;
};

export const getPortfolioStocksDetails = async (
  apiClient: AxiosInstance,
  portfolioId: number,
  userId?: number,
  limit?: number,
  offset?: number,
  action?: string,
  /** When false, skips an extra DB round-trip for sentiment_reasons (grid list). Default true. */
  includeSentimentReasons = true,
  sortBy?: string,
  sortOrder?: 'asc' | 'desc',
  sectors?: string[],
  sentiments?: string[]
): Promise<any> => {
  const response = await apiClient.get<any>(
    `/portfolio/stocks-details/${portfolioId}`,
    {
      params: {
        limit,
        offset,
        userId,
        action,
        include_sentiment_reasons: includeSentimentReasons,
        sort_by: sortBy,
        sort_order: sortOrder,
        sector_filters: sectors?.join(','),
        sentiment_filters: sentiments?.join(','),
      },
    }
  );
  return response.data;
};

export const getUserStocksDetails = async (
  apiClient: AxiosInstance,
  country?: string,
  userId?: number,
  limit?: number,
  offset?: number,
  action?: string,
  /** Pass `true` to merge latest `stocks_sentiment_analysis` (extra round-trip). Default: omit / false. */
  includeSentimentReasons = false,
  sortBy?: string,
  sortOrder?: 'asc' | 'desc',
  sectors?: string[],
  sentiments?: string[]
): Promise<any> => {
  const response = await apiClient.get<any>('/portfolio/user-stocks-details', {
    params: {
      country,
      limit,
      offset,
      userId,
      action,
      sort_by: sortBy,
      sort_order: sortOrder,
      sector_filters: sectors?.join(','),
      sentiment_filters: sentiments?.join(','),
      ...(includeSentimentReasons ? { include_sentiment_reasons: true } : {}),
    },
  });
  return response.data;
};

export const getUserPortfolioStocksDetails = async (
  apiClient: AxiosInstance,
  country?: string,
  userId?: number,
  limit?: number,
  offset?: number,
  action?: string,
  /** Pass `true` to merge latest `stocks_sentiment_analysis` (extra round-trip). Default: omit / false. */
  includeSentimentReasons = false,
  sortBy?: string,
  sortOrder?: 'asc' | 'desc',
  sectors?: string[],
  sentiments?: string[]
): Promise<any> => {
  const response = await apiClient.get<any>(
    '/portfolio/user-portfolio-stocks-details',
    {
      params: {
        country,
        limit,
        offset,
        userId,
        action,
        sort_by: sortBy,
        sort_order: sortOrder,
        sector_filters: sectors?.join(','),
        sentiment_filters: sentiments?.join(','),
        ...(includeSentimentReasons ? { include_sentiment_reasons: true } : {}),
      },
    }
  );
  return response.data;
};

export const getUserDefaultPortfolioStocksDetails = async (
  apiClient: AxiosInstance,
  country?: string,
  userId?: number,
  limit?: number,
  offset?: number,
  action?: string,
  /** Pass `true` to merge latest `stocks_sentiment_analysis` (extra round-trip). Default: omit / false. */
  includeSentimentReasons = false,
  sortBy?: string,
  sortOrder?: 'asc' | 'desc',
  sectors?: string[],
  sentiments?: string[]
): Promise<any> => {
  const response = await apiClient.get<any>(
    '/portfolio/user-default-portfolio-stocks-details',
    {
      params: {
        country,
        limit,
        offset,
        userId,
        action,
        sort_by: sortBy,
        sort_order: sortOrder,
        sector_filters: sectors?.join(','),
        sentiment_filters: sentiments?.join(','),
        ...(includeSentimentReasons ? { include_sentiment_reasons: true } : {}),
      },
    }
  );
  return response.data;
};

export const getUserNews = async (
  apiClient: AxiosInstance,
  country?: string,
  limit?: number,
  offset?: number,
  sectors?: string[],
  sentiments?: string[],
  sourceTypes?: string[]
): Promise<PortfolioStocksMarketNewsPaginated> => {
  const response = await apiClient.get<PortfolioStocksMarketNewsPaginated>(
    '/portfolio/user-news',
    {
      params: {
        country,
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

export const getUserAlerts = async (
  apiClient: AxiosInstance,
  country?: string,
  limit?: number,
  offset?: number,
  sectors?: string[],
  sentiments?: string[]
): Promise<PortfolioStocksMarketAlertsPaginated> => {
  const response = await apiClient.get<PortfolioStocksMarketAlertsPaginated>(
    '/portfolio/user-alerts',
    {
      params: {
        country,
        limit,
        offset,
        sector_filters: sectors?.join(','),
        sentiment_filters: sentiments?.join(','),
      },
    }
  );
  return response.data;
};

export const getUserUpcomingEarnings = async (
  apiClient: AxiosInstance,
  country?: string,
  limit?: number,
  offset?: number,
  sectors?: string[],
  sentiments?: string[]
): Promise<PortfolioStocksUpcomingEarnings[]> => {
  const response = await apiClient.get<PortfolioStocksUpcomingEarnings[]>(
    '/portfolio/user-upcoming-earnings',
    {
      params: {
        country,
        limit,
        offset,
        sector_filters: sectors?.join(','),
        sentiment_filters: sentiments?.join(','),
      },
    }
  );
  return response.data;
};

export const getUserSectorWiseAllocation = async (
  apiClient: AxiosInstance,
  country?: string
): Promise<PortfolioSectorWiseStocksAllocation[]> => {
  const response = await apiClient.get<PortfolioSectorWiseStocksAllocation[]>(
    '/portfolio/user-sector-wise-allocation',
    { params: { country } }
  );
  return response.data;
};

export const getUserBenchmarkDrawdownValueTrend = async (
  apiClient: AxiosInstance,
  country?: string,
  days = 90
): Promise<PortfolioBenchmarkDrawdownValueTrend[]> => {
  const response = await apiClient.get<PortfolioBenchmarkDrawdownValueTrend[]>(
    '/portfolio/user-benchmark-drawdown-trend',
    { params: { country, days } }
  );
  return response.data;
};

export const getStocksMetricsDetails = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<StockMetricsDetails[]> => {
  const response = await apiClient.get<StockMetricsDetails[]>(
    `/portfolio/stocks-metrics-details/${stockId}`
  );
  return response.data;
};

export const getIndustryAverageMetricValues = async (
  apiClient: AxiosInstance,
  sector: string
): Promise<IndustryAverageMetricValues[]> => {
  const response = await apiClient.get<IndustryAverageMetricValues[]>(
    `/portfolio/industry-average-metrics/${encodeURIComponent(sector)}`
  );
  return response.data;
};

export const updatePortfolioStockQuantity = async (
  apiClient: AxiosInstance,
  portfolioId: number,
  stockId: number,
  updateRequest: UpdatePortfolioStockQuantityRequest
): Promise<UpdatePortfolioStockQuantityResponse> => {
  const response = await apiClient.put<UpdatePortfolioStockQuantityResponse>(
    `/portfolio/stocks/${portfolioId}/${stockId}/quantity`,
    updateRequest
  );
  return response.data;
};

export const getStockFlags = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<PortfolioStockFlag[]> => {
  const response = await apiClient.get<PortfolioStockFlag[]>(
    `/portfolio/stocks-flags/${stockId}`
  );
  return response.data;
};

export const updatePortfolioStockAction = async (
  apiClient: AxiosInstance,
  portfolioId: number,
  stockId: number,
  updateRequest: UpdatePortfolioStockActionRequest
): Promise<UpdatePortfolioStockActionResponse> => {
  const response = await apiClient.put<UpdatePortfolioStockActionResponse>(
    `/portfolio/stocks-action/${portfolioId}/${stockId}`,
    updateRequest
  );
  return response.data;
};
export const updateGlobalStockAction = async (
  apiClient: AxiosInstance,
  userId: number,
  stockId: number,
  updateRequest: UpdatePortfolioStockActionRequest
): Promise<{ success: boolean; count: number }> => {
  const response = await apiClient.put<{ success: boolean; count: number }>(
    `/portfolio/stocks-action-global/${userId}/${stockId}`,
    updateRequest
  );
  return response.data;
};

export const updateSystemWideStockAction = async (
  apiClient: AxiosInstance,
  stockId: number,
  updateRequest: UpdatePortfolioStockActionRequest & { ticker?: string }
): Promise<{ success: boolean; count: number }> => {
  const response = await apiClient.put<{ success: boolean; count: number }>(
    `/portfolio/stocks-action-system-wide/${stockId}`,
    updateRequest
  );
  return response.data;
};

export const deleteSystemWideStock = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<{ success: boolean; count: number }> => {
  const response = await apiClient.delete<{ success: boolean; count: number }>(
    `/portfolio/stocks-system-wide/${stockId}`
  );
  return response.data;
};

export const getTickerSearch = async (
  apiClient: AxiosInstance,
  query = '',
  limit = 400,
  offset = 0
): Promise<TickerSearch[]> => {
  const response = await apiClient.get<TickerSearch[]>(
    '/portfolio/ticker-search',
    {
      params: { q: query, limit, offset },
    }
  );
  return response.data;
};

export const deletePortfolio = async (
  apiClient: AxiosInstance,
  id: number
): Promise<{ success: boolean; portfolio_id: number }> => {
  const response = await apiClient.delete<{
    success: boolean;
    portfolio_id: number;
  }>(`/portfolio/${id}`);
  return response.data;
};

export const updatePortfolioStockPriority = async (
  apiClient: AxiosInstance,
  portfolioId: number,
  stockId: number,
  request: UpdatePortfolioStockPriorityRequest
): Promise<UpdatePortfolioStockPriorityResponse> => {
  const response = await apiClient.put<UpdatePortfolioStockPriorityResponse>(
    `/portfolio/stocks-priority/${portfolioId}/${stockId}`,
    request
  );
  return response.data;
};

export const updateGlobalStockPriority = async (
  apiClient: AxiosInstance,
  userId: number,
  stockId: number,
  request: UpdatePortfolioStockPriorityRequest
): Promise<{ success: boolean; count: number }> => {
  const response = await apiClient.put<{ success: boolean; count: number }>(
    `/portfolio/stocks-priority-global/${userId}/${stockId}`,
    request
  );
  return response.data;
};

export const triggerIngestion = async (
  apiClient: AxiosInstance,
  request: IngestionTriggerRequest
): Promise<IngestionTriggerResponse> => {
  const response = await apiClient.post<IngestionTriggerResponse>(
    '/portfolio/ingest',
    request
  );
  return response.data;
};

export const getStockIngestionJobs = async (
  apiClient: AxiosInstance,
  limit = 50,
  auditedRequestIds: readonly number[] = []
): Promise<StockIngestionJobProgress[]> => {
  const response = await apiClient.get<StockIngestionJobProgress[]>(
    '/portfolio/ingest/jobs',
    {
      params: {
        limit,
        audited_request_ids:
          auditedRequestIds.length > 0
            ? auditedRequestIds.join(',')
            : undefined,
      },
    }
  );
  return response.data;
};

export const checkTickersExist = async (
  apiClient: AxiosInstance,
  tickers: string[]
): Promise<Record<string, boolean>> => {
  const response = await apiClient.post<Record<string, boolean>>(
    '/portfolio/check-existence',
    { tickers }
  );
  return response.data;
};

export const flushPortfolioCache = async (
  apiClient: AxiosInstance
): Promise<{ success: boolean }> => {
  const response = await apiClient.delete<{ success: boolean }>(
    '/portfolio/cache/flush'
  );
  return response.data;
};
