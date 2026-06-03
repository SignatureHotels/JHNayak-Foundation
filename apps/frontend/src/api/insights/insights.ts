import { AxiosInstance } from 'axios';
import {
  StocksIndicators,
  InstrumentPrices,
  ForexRates,
  BenchmarkHistory,
  InstrumentCorrelationMatrixLatest,
  StockVsBenchmarkVolatility,
  StocksUpcomingEvents,
  StocksDriverAnalysis,
  StocksInsightsAiSummary,
  StocksDetails,
  StocksEvents,
  StocksPriceVolatility,
  InstrumentPriceVolatility,
  PaginatedResponse,
  PortfolioStocksMarketAlerts,
  PortfolioStocksMarketNews,
  StocksMarketAlerts,
  StockCausalityNewsFeed,
} from '@ef-workspace/shared-utility';

export const getStocksIndicators = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<StocksIndicators[]> => {
  const response = await apiClient.get<StocksIndicators[]>(
    `/insights/stocks-indicators/${stockId}`
  );
  return response.data;
};

export const getInstrumentPrices = async (
  apiClient: AxiosInstance,
  instrumentId: number
): Promise<InstrumentPrices[]> => {
  const response = await apiClient.get<InstrumentPrices[]>(
    `/insights/instrument-prices/${instrumentId}`
  );
  return response.data;
};

export const getForexRates = async (
  apiClient: AxiosInstance
): Promise<ForexRates[]> => {
  const response = await apiClient.get<ForexRates[]>(
    `/insights/forex-rates`
  );
  return response.data;
};

export const getBenchmarkHistory = async (
  apiClient: AxiosInstance,
  benchmarkId: number
): Promise<BenchmarkHistory[]> => {
  const response = await apiClient.get<BenchmarkHistory[]>(
    `/insights/benchmark-history/${benchmarkId}`
  );
  return response.data;
};

export const getInstrumentCorrelationMatrixLatest = async (
  apiClient: AxiosInstance,
  ticker?: string
): Promise<InstrumentCorrelationMatrixLatest[]> => {
  const response = await apiClient.get<InstrumentCorrelationMatrixLatest[]>(
    `/insights/instrument-correlation-matrix-latest`,
    {
      params: { ticker },
    }
  );
  return response.data;
};

export const getStockVsBenchmarkVolatility = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<StockVsBenchmarkVolatility[]> => {
  const response = await apiClient.get<StockVsBenchmarkVolatility[]>(
    `/insights/stock-vs-benchmark-volatility/${stockId}`
  );
  return response.data;
};

export const getStocksUpcomingEvents = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<StocksUpcomingEvents[]> => {
  const response = await apiClient.get<StocksUpcomingEvents[]>(
    `/insights/stocks-upcoming-events/${stockId}`
  );
  return response.data;
};

export const getStocksDriverAnalysis = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<StocksDriverAnalysis[]> => {
  const response = await apiClient.get<StocksDriverAnalysis[]>(
    `/insights/stocks-driver-analysis/${stockId}`
  );
  return response.data;
};

export const getStocksInsightsAiSummary = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<StocksInsightsAiSummary | null> => {
  const response = await apiClient.get<StocksInsightsAiSummary | null>(
    `/insights/stocks-insights-ai-summary/${stockId}`
  );
  return response.data;
};

export const getStocksDetails = async (
  apiClient: AxiosInstance,
  ticker: string
): Promise<StocksDetails | null> => {
  const response = await apiClient.get<StocksDetails | null>(
    `/insights/stocks-details/${encodeURIComponent(ticker)}`
  );
  return response.data;
};

export const getStocksEvents = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<StocksEvents[]> => {
  const response = await apiClient.get<StocksEvents[]>(
    `/insights/stocks-events/${stockId}`
  );
  return response.data;
};

/** `vw_stock_causality_news_feed` — deduped, tab filters, pagination (`tab` default `direct`). */
export const getStockCausalityNewsFeed = async (
  apiClient: AxiosInstance,
  stockId: number,
  options?: {
    limit?: number;
    offset?: number;
    tab?: string;
    startDate?: string;
    endDate?: string;
    includeTotal?: boolean;
  }
): Promise<PaginatedResponse<StockCausalityNewsFeed>> => {
  const { limit, offset, tab, startDate, endDate, includeTotal } = options ?? {};
  const response = await apiClient.get<PaginatedResponse<StockCausalityNewsFeed>>(
    `/insights/stock-causality-news-feed/${stockId}`,
    {
      params: {
        ...(limit != null ? { limit } : {}),
        ...(offset != null ? { offset } : {}),
        ...(tab != null && tab !== '' ? { tab } : {}),
        ...(startDate != null && startDate !== '' ? { startDate } : {}),
        ...(endDate != null && endDate !== '' ? { endDate } : {}),
        ...(includeTotal != null ? { includeTotal } : {}),
      },
    }
  );
  return response.data;
};

// Chart metadata (peer, benchmark, forex) per ticker
export interface StockChartMetadata {
  stock_ticker: string;
  peer_ticker: string;
  benchmark_ticker: string;
  forex_pairs: string[];
  local_currency: string;
  target_currency: string;
}

export const getStockChartMetadata = async (
  apiClient: AxiosInstance,
  ticker: string
): Promise<StockChartMetadata | null> => {
  const response = await apiClient.get<StockChartMetadata | null>(
    `/insights/stock-chart-metadata/${encodeURIComponent(ticker)}`
  );
  return response.data;
};

// Realtime prices (1-minute) from backend proxy; accepts multiple symbols
export type RealTimePriceRecord = {
  date: string;
  open: number;
  low: number;
  high: number;
  close: number;
  volume: number;
};

export type HistoricalEodRecord = {
  date: string;
  close: number;
  change?: number;
  changePercent?: number;
};

export const getRealTimePrices = async (
  apiClient: AxiosInstance,
  symbols: string[]
): Promise<Record<string, RealTimePriceRecord[]>> => {
  const response = await apiClient.get<Record<string, RealTimePriceRecord[]>>(
    `/insights/realtime-price`,
    {
      params: {
        symbols: symbols.join(','),
      },
    }
  );
  return response.data;
};

export const getHistoricalPriceEod = async (
  apiClient: AxiosInstance,
  symbols: string[],
  days?: number
): Promise<Record<string, HistoricalEodRecord[]>> => {
  const response = await apiClient.get<Record<string, HistoricalEodRecord[]>>(
    `/insights/historical-price-eod`,
    {
      params: {
        symbols: symbols.join(','),
        days,
      },
    }
  );
  return response.data;
};

export const getStocksPriceVolatility = async (
  apiClient: AxiosInstance,
  stockId: number,
  period?: string
): Promise<StocksPriceVolatility[]> => {
  const response = await apiClient.get<StocksPriceVolatility[]>(
    `/insights/stocks-price-volatility/${stockId}`,
    {
      params: period ? { period } : undefined,
    }
  );
  return response.data;
};

export const getInstrumentPriceVolatility = async (
  apiClient: AxiosInstance,
  instrumentId: number,
  period?: string
): Promise<InstrumentPriceVolatility[]> => {
  const response = await apiClient.get<InstrumentPriceVolatility[]>(
    `/insights/instrument-price-volatility/${instrumentId}`,
    {
      params: period ? { period } : undefined,
    }
  );
  return response.data;
};

export const getStocksAlerts = async (
  apiClient: AxiosInstance,
  stockId: number,
  limit?: number,
  offset?: number
): Promise<PaginatedResponse<PortfolioStocksMarketAlerts>> => {
  const response = await apiClient.get<
    PaginatedResponse<PortfolioStocksMarketAlerts>
  >(`/insights/alerts/${stockId}`, {
    params: { limit, offset },
  });
  return response.data;
};

export const getStocksNews = async (
  apiClient: AxiosInstance,
  stockId: number,
  limit?: number,
  offset?: number
): Promise<PaginatedResponse<PortfolioStocksMarketNews>> => {
  const response = await apiClient.get<
    PaginatedResponse<PortfolioStocksMarketNews>
  >(`/insights/news/${stockId}`, {
    params: { limit, offset },
  });
  return response.data;
};

export const getStocksMarketAlerts = async (
  apiClient: AxiosInstance,
  stockId: number,
  limit?: number,
  offset?: number,
  filters?: {
    alertType?: string;
    startDate?: string;
    endDate?: string;
    excludeAlertTypes?: string[];
  }
): Promise<PaginatedResponse<StocksMarketAlerts>> => {
  const params: {
    limit?: number;
    offset?: number;
    alertType?: string;
    startDate?: string;
    endDate?: string;
    excludeAlertTypes?: string;
  } = { limit, offset };
  if (filters?.alertType) params.alertType = filters.alertType;
  if (filters?.startDate) params.startDate = filters.startDate;
  if (filters?.endDate) params.endDate = filters.endDate;
  if (filters?.excludeAlertTypes && filters.excludeAlertTypes.length > 0) {
    params.excludeAlertTypes = filters.excludeAlertTypes.join(',');
  }

  const response = await apiClient.get<PaginatedResponse<StocksMarketAlerts>>(
    `/insights/stocks-market-alerts/${stockId}`,
    {
      params,
    }
  );
  return response.data;
};

export type RSIDataRecord = {
  date: string;
  rsi: number;
};

export const getTechnicalIndicatorRSI = async (
  apiClient: AxiosInstance,
  symbol: string,
  timeframe?: string,
  period?: number
): Promise<RSIDataRecord[]> => {
  const response = await apiClient.get<RSIDataRecord[]>(
    `/insights/technical-indicator/rsi`,
    {
      params: {
        symbol,
        timeframe,
        period,
      },
    }
  );
  return response.data;
};

export type AfterMarketDataRecord = {
  date: string;
  off_market_price: number;
  off_market_volume: number;
};

export const getAfterMarketData = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<AfterMarketDataRecord[]> => {
  const response = await apiClient.get<AfterMarketDataRecord[]>(
    `/insights/after-market/${stockId}`
  );
  return response.data;
};
