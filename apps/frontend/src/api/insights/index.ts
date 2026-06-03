import { AxiosInstance } from 'axios';
import {
  getStocksIndicators,
  getInstrumentPrices,
  getForexRates,
  getBenchmarkHistory,
  getInstrumentCorrelationMatrixLatest,
  getStockVsBenchmarkVolatility,
  getStocksUpcomingEvents,
  getStocksDriverAnalysis,
  getStocksInsightsAiSummary,
  getStocksDetails,
  getStocksEvents,
  getStockCausalityNewsFeed,
  getStockChartMetadata,
  getRealTimePrices,
  getHistoricalPriceEod,
  getStocksPriceVolatility,
  getInstrumentPriceVolatility,
  getStocksAlerts,
  getStocksNews,
  getStocksMarketAlerts,
  getTechnicalIndicatorRSI,
} from './insights';
import {
  INSIGHTS_QUERY_KEYS,
  normalizeInsightsSymbolList,
} from './query-constants';

export const insightsQueries = {
  stocksIndicators: (stockId: number) => ({
    queryKey: INSIGHTS_QUERY_KEYS.STOCKS_INDICATORS(stockId),
    queryFn: (apiClient: AxiosInstance) =>
      getStocksIndicators(apiClient, stockId),
  }),
  instrumentPrices: (instrumentId: number) => ({
    queryKey: INSIGHTS_QUERY_KEYS.INSTRUMENT_PRICES(instrumentId),
    queryFn: (apiClient: AxiosInstance) =>
      getInstrumentPrices(apiClient, instrumentId),
  }),
  forexRates: () => ({
    queryKey: INSIGHTS_QUERY_KEYS.FOREX_RATES(),
    queryFn: (apiClient: AxiosInstance) =>
      getForexRates(apiClient),
  }),
  benchmarkHistory: (benchmarkId: number) => ({
    queryKey: INSIGHTS_QUERY_KEYS.BENCHMARK_HISTORY(benchmarkId),
    queryFn: (apiClient: AxiosInstance) =>
      getBenchmarkHistory(apiClient, benchmarkId),
  }),
  instrumentCorrelationMatrixLatest: (ticker?: string) => ({
    queryKey: INSIGHTS_QUERY_KEYS.INSTRUMENT_CORRELATION_MATRIX_LATEST(ticker),
    queryFn: (apiClient: AxiosInstance) =>
      getInstrumentCorrelationMatrixLatest(apiClient, ticker),
  }),
  stockVsBenchmarkVolatility: (stockId: number) => ({
    queryKey: INSIGHTS_QUERY_KEYS.STOCK_VS_BENCHMARK_VOLATILITY(stockId),
    queryFn: (apiClient: AxiosInstance) =>
      getStockVsBenchmarkVolatility(apiClient, stockId),
  }),
  stocksUpcomingEvents: (stockId: number) => ({
    queryKey: INSIGHTS_QUERY_KEYS.STOCKS_UPCOMING_EVENTS(stockId),
    queryFn: (apiClient: AxiosInstance) =>
      getStocksUpcomingEvents(apiClient, stockId),
  }),
  stocksDriverAnalysis: (stockId: number) => ({
    queryKey: INSIGHTS_QUERY_KEYS.STOCKS_DRIVER_ANALYSIS(stockId),
    queryFn: (apiClient: AxiosInstance) =>
      getStocksDriverAnalysis(apiClient, stockId),
  }),
  stocksInsightsAiSummary: (stockId: number) => ({
    queryKey: INSIGHTS_QUERY_KEYS.STOCKS_INSIGHTS_AI_SUMMARY(stockId),
    queryFn: (apiClient: AxiosInstance) =>
      getStocksInsightsAiSummary(apiClient, stockId),
  }),
  stocksDetails: (ticker: string) => ({
    queryKey: INSIGHTS_QUERY_KEYS.STOCKS_DETAILS(ticker),
    queryFn: (apiClient: AxiosInstance) =>
      getStocksDetails(apiClient, ticker),
  }),
  stocksEvents: (stockId: number) => ({
    queryKey: INSIGHTS_QUERY_KEYS.STOCKS_EVENTS(stockId),
    queryFn: (apiClient: AxiosInstance) =>
      getStocksEvents(apiClient, stockId),
  }),
  stockCausalityNewsFeed: (
    stockId: number,
    options?: {
      limit?: number;
      offset?: number;
      tab?: string;
      startDate?: string;
      endDate?: string;
      includeTotal?: boolean;
    }
  ) => ({
    queryKey: INSIGHTS_QUERY_KEYS.STOCK_CAUSALITY_NEWS_FEED(
      stockId,
      options?.limit,
      options?.offset,
      options?.tab,
      options?.startDate,
      options?.endDate,
      options?.includeTotal
    ),
    queryFn: (apiClient: AxiosInstance) =>
      getStockCausalityNewsFeed(apiClient, stockId, options),
  }),
  stockChartMetadata: (ticker: string) => ({
    queryKey: INSIGHTS_QUERY_KEYS.STOCK_CHART_METADATA(ticker),
    queryFn: (apiClient: AxiosInstance) =>
      getStockChartMetadata(apiClient, ticker),
  }),
  realtimePrices: (symbols: string[]) => {
    const normalized = normalizeInsightsSymbolList(symbols);
    return {
      queryKey: INSIGHTS_QUERY_KEYS.REALTIME_PRICES(normalized),
      queryFn: (apiClient: AxiosInstance) =>
        getRealTimePrices(apiClient, normalized),
    };
  },
  historicalPriceEod: (symbols: string[], days?: number) => {
    const normalized = normalizeInsightsSymbolList(symbols);
    return {
      queryKey: INSIGHTS_QUERY_KEYS.HISTORICAL_PRICE_EOD(normalized, days),
      queryFn: (apiClient: AxiosInstance) =>
        getHistoricalPriceEod(apiClient, normalized, days),
    };
  },
  stocksPriceVolatility: (stockId: number, period?: string) => ({
    queryKey: INSIGHTS_QUERY_KEYS.STOCKS_PRICE_VOLATILITY(stockId, period),
    queryFn: (apiClient: AxiosInstance) =>
      getStocksPriceVolatility(apiClient, stockId, period),
  }),
  instrumentPriceVolatility: (instrumentId: number, period?: string) => ({
    queryKey: INSIGHTS_QUERY_KEYS.INSTRUMENT_PRICE_VOLATILITY(
      instrumentId,
      period
    ),
    queryFn: (apiClient: AxiosInstance) =>
      getInstrumentPriceVolatility(apiClient, instrumentId, period),
  }),
  stocksAlerts: (stockId: number, limit?: number, offset?: number) => ({
    queryKey: INSIGHTS_QUERY_KEYS.STOCKS_ALERTS(stockId, limit, offset),
    queryFn: (apiClient: AxiosInstance) =>
      getStocksAlerts(apiClient, stockId, limit, offset),
  }),
  stocksNews: (stockId: number, limit?: number, offset?: number) => ({
    queryKey: INSIGHTS_QUERY_KEYS.STOCKS_NEWS(stockId, limit, offset),
    queryFn: (apiClient: AxiosInstance) =>
      getStocksNews(apiClient, stockId, limit, offset),
  }),
  stocksMarketAlerts: (
    stockId: number,
    limit?: number,
    offset?: number,
    filters?: {
      alertType?: string;
      startDate?: string;
      endDate?: string;
      excludeAlertTypes?: string[];
    }
  ) => ({
    queryKey: ['insights', 'stocks-market-alerts', stockId, limit, offset, filters],
    queryFn: (apiClient: AxiosInstance) =>
      getStocksMarketAlerts(apiClient, stockId, limit, offset, filters),
  }),
  technicalIndicatorRSI: (symbol: string, timeframe?: string, period?: number) => ({
    queryKey: INSIGHTS_QUERY_KEYS.TECHNICAL_INDICATOR_RSI(symbol, timeframe, period),
    queryFn: (apiClient: AxiosInstance) =>
      getTechnicalIndicatorRSI(apiClient, symbol, timeframe, period),
  }),
};
