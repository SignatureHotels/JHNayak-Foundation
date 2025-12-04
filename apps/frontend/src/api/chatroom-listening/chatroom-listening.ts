import { AxiosInstance } from 'axios';
import {
  StocksChatroomFilters,
  StocksSentimentAnalysis,
  StocksPriceDataHistory,
  StocksWordCloudMetrics,
  ChatroomStocksAlerts,
  ChatroomAiChatInteractions,
  ChatroomStocksNewsChat,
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

export const getStocksWordCloudMetrics = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<StocksWordCloudMetrics[]> => {
  const response = await apiClient.get<StocksWordCloudMetrics[]>(
    `/chatroom-listening/word-cloud-metrics/${stockId}`
  );
  return response.data;
};

export const getChatroomStocksAlerts = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<ChatroomStocksAlerts[]> => {
  const response = await apiClient.get<ChatroomStocksAlerts[]>(
    `/chatroom-listening/stocks-alerts/${stockId}`
  );
  return response.data;
};

export const getChatroomAiChatInteractions = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<ChatroomAiChatInteractions[]> => {
  const response = await apiClient.get<ChatroomAiChatInteractions[]>(
    `/chatroom-listening/ai-chat-interactions/${stockId}`
  );
  return response.data;
};

export const getChatroomStocksNewsChat = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<ChatroomStocksNewsChat[]> => {
  const response = await apiClient.get<ChatroomStocksNewsChat[]>(
    `/chatroom-listening/stocks-news-chat/${stockId}`
  );
  return response.data;
};

