import { AxiosInstance } from 'axios';
import {
  PortfolioSectorWiseStocksAllocation,
  PortfolioStocksMarketNewsPaginated,
  PortfolioStocksMarketAlertsPaginated,
  PortfolioStocksUpcomingEarnings,
  PortfolioBenchmarkDrawdownValueTrend,
  PortfolioSummary,
  PortfolioAiAnalysis,
  PortfolioStocksEvents,
  PortfolioStocksDetails,
  StockMetricsDetails,
  IndustryAverageMetricValues,
  UpdatePortfolioStockQuantityRequest,
  UpdatePortfolioStockQuantityResponse,
  PortfolioStockFlag,
  UserPortfolio,
} from '@ef-workspace/shared-utility';

export const getUserPortfolios = async (
  apiClient: AxiosInstance,
  userId: number
): Promise<UserPortfolio[]> => {
  const response = await apiClient.get<UserPortfolio[]>(`/api/portfolio/user/${userId}`);
  return response.data;
};

export const getPortfolioNews = async (
  apiClient: AxiosInstance,
  portfolioId: number,
  limit?: number,
  offset?: number
): Promise<PortfolioStocksMarketNewsPaginated> => {
  const response = await apiClient.get<PortfolioStocksMarketNewsPaginated>(
    `/api/portfolio/news/${portfolioId}`,
    { params: { limit, offset } }
  );
  return response.data;
};

export const getPortfolioSectorWiseAllocation = async (
  apiClient: AxiosInstance,
  portfolioId: number
): Promise<PortfolioSectorWiseStocksAllocation[]> => {
  const response = await apiClient.get<PortfolioSectorWiseStocksAllocation[]>(
    `/api/portfolio/sector-wise-allocation/${portfolioId}`
  );
  return response.data;
};

export const getPortfolioSummary = async (
  apiClient: AxiosInstance,
  portfolioId: number
): Promise<PortfolioSummary[]> => {
  const response = await apiClient.get<PortfolioSummary[]>(
    `/api/portfolio/summary/${portfolioId}`
  );
  return response.data;
};

export const getPortfolioAlerts = async (
  apiClient: AxiosInstance,
  portfolioId: number,
  limit?: number,
  offset?: number
): Promise<PortfolioStocksMarketAlertsPaginated> => {
  const response = await apiClient.get<PortfolioStocksMarketAlertsPaginated>(
    `/api/portfolio/alerts/${portfolioId}`,
    { params: { limit, offset } }
  );
  return response.data;
};

export const getPortfolioUpcomingEarnings = async (
  apiClient: AxiosInstance,
  portfolioId: number
): Promise<PortfolioStocksUpcomingEarnings[]> => {
  const response = await apiClient.get<PortfolioStocksUpcomingEarnings[]>(
    `/api/portfolio/upcoming-earnings/${portfolioId}`
  );
  return response.data;
};

export const getPortfolioBenchmarkDrawdownValueTrend = async (
  apiClient: AxiosInstance,
  portfolioId: number,
  days = 90
): Promise<PortfolioBenchmarkDrawdownValueTrend[]> => {
  const response = await apiClient.get<PortfolioBenchmarkDrawdownValueTrend[]>(
    `/api/portfolio/benchmark-drawdown-trend/${portfolioId}`,
    { params: { days } }
  );
  return response.data;
};

export const getPortfolioAiAnalysis = async (
  apiClient: AxiosInstance,
  portfolioId: number
): Promise<PortfolioAiAnalysis[]> => {
  const response = await apiClient.get<PortfolioAiAnalysis[]>(
    `/api/portfolio/ai-analysis/${portfolioId}`
  );
  return response.data;
};

export const getPortfolioStocksEvents = async (
  apiClient: AxiosInstance,
  portfolioId: number
): Promise<PortfolioStocksEvents[]> => {
  const response = await apiClient.get<PortfolioStocksEvents[]>(
    `/api/portfolio/stocks-events/${portfolioId}`
  );
  return response.data;
};

export const getPortfolioStocksDetails = async (
  apiClient: AxiosInstance,
  portfolioId: number
): Promise<PortfolioStocksDetails[]> => {
  const response = await apiClient.get<PortfolioStocksDetails[]>(
    `/api/portfolio/stocks-details/${portfolioId}`
  );
  return response.data;
};

export const getStocksMetricsDetails = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<StockMetricsDetails[]> => {
  const response = await apiClient.get<StockMetricsDetails[]>(
    `/api/portfolio/stocks-metrics-details/${stockId}`
  );
  return response.data;
};

export const getIndustryAverageMetricValues = async (
  apiClient: AxiosInstance,
  sector: string
): Promise<IndustryAverageMetricValues[]> => {
  const response = await apiClient.get<IndustryAverageMetricValues[]>(
    `/api/portfolio/industry-average-metrics/${encodeURIComponent(sector)}`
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
    `/api/portfolio/stocks/${portfolioId}/${stockId}/quantity`,
    updateRequest
  );
  return response.data;
};

export const getStockFlags = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<PortfolioStockFlag[]> => {
  const response = await apiClient.get<PortfolioStockFlag[]>(
    `/api/portfolio/stocks-flags/${stockId}`
  );
  return response.data;
};
