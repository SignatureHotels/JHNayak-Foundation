import { AxiosInstance } from 'axios';
import {
  StocksChatroomFilters,
  StocksSentimentAnalysis,
  StocksPriceDataHistory,
} from '@ef-workspace/shared-utility';

export const getStocksChatroomFilters = async (
  apiClient: AxiosInstance
): Promise<StocksChatroomFilters[]> => {
  const response = await apiClient.get<StocksChatroomFilters[]>(
    `/chatroom-listening/filters`
  );
  return response.data;
};

export const getStocksSentimentAnalysis = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<StocksSentimentAnalysis[]> => {
  const response = await apiClient.get<StocksSentimentAnalysis[]>(
    `/chatroom-listening/sentiment-analysis/${stockId}`
  );
  return response.data;
};

export const getStocksPriceDataHistory = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<StocksPriceDataHistory[]> => {
  const response = await apiClient.get<StocksPriceDataHistory[]>(
    `/chatroom-listening/price-data-history/${stockId}`
  );
  return response.data;
};

