import { AxiosInstance } from 'axios';
import {
  StocksFundamentalsValuation,
  StocksFundamentalsCashflow,
  StocksFundamentalsMarginGrowth,
  StocksFundamentalsBalance,
  StocksPriceTrendAnalysis,
  StocksValuationTrendAnalysis,
  StocksRevenueTrendAnalysis,
} from '@ef-workspace/shared-utility';

export const getStocksFundamentalsValuation = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<StocksFundamentalsValuation[]> => {
  const response = await apiClient.get<StocksFundamentalsValuation[]>(
    `/fundamentals/valuation/${stockId}`
  );
  return response.data;
};

export const getStocksFundamentalsCashflow = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<StocksFundamentalsCashflow[]> => {
  const response = await apiClient.get<StocksFundamentalsCashflow[]>(
    `/fundamentals/cashflow/${stockId}`
  );
  return response.data;
};

export const getStocksFundamentalsMarginGrowth = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<StocksFundamentalsMarginGrowth[]> => {
  const response = await apiClient.get<StocksFundamentalsMarginGrowth[]>(
    `/fundamentals/margin-growth/${stockId}`
  );
  return response.data;
};

export const getStocksFundamentalsBalance = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<StocksFundamentalsBalance[]> => {
  const response = await apiClient.get<StocksFundamentalsBalance[]>(
    `/fundamentals/balance/${stockId}`
  );
  return response.data;
};

export const getStocksPriceTrendAnalysis = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<StocksPriceTrendAnalysis[]> => {
  const response = await apiClient.get<StocksPriceTrendAnalysis[]>(
    `/fundamentals/price-trend-analysis/${stockId}`
  );
  return response.data;
};

export const getStocksValuationTrendAnalysis = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<StocksValuationTrendAnalysis[]> => {
  const response = await apiClient.get<StocksValuationTrendAnalysis[]>(
    `/fundamentals/valuation-trend-analysis/${stockId}`
  );
  return response.data;
};

export const getStocksRevenueTrendAnalysis = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<StocksRevenueTrendAnalysis[]> => {
  const response = await apiClient.get<StocksRevenueTrendAnalysis[]>(
    `/fundamentals/revenue-trend-analysis/${stockId}`
  );
  return response.data;
};

