import { AxiosInstance } from 'axios';
import { StocksIndicators, InstrumentPrices, ForexRates, BenchmarkHistory, InstrumentCorrelationMatrixLatest, StockVsBenchmarkVolatility, StocksUpcomingEvents, StocksDriverAnalysis, StocksInsightsAiSummary } from '@ef-workspace/shared-utility';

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
  apiClient: AxiosInstance
): Promise<InstrumentCorrelationMatrixLatest[]> => {
  const response = await apiClient.get<InstrumentCorrelationMatrixLatest[]>(
    `/insights/instrument-correlation-matrix-latest`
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

