import { AxiosInstance } from 'axios';
import {
  StocksChatroomFilters,
  StocksSentimentAnalysis,
  StocksPriceDataHistory,
  StocksWordCloudMetrics,
  ChatroomStocksAlerts,
  ChatroomAiChatInteractions,
  ChatroomStocksNewsChat,
  ChatroomStocksChatSentiments,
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
  stockId: number,
  filters?: {
    startDate?: string;
    endDate?: string;
    sentimentLabel?: string;
  }
): Promise<StocksSentimentAnalysis[]> => {
  const params = new URLSearchParams();
  if (filters?.startDate) {
    params.append('startDate', filters.startDate);
  }
  if (filters?.endDate) {
    params.append('endDate', filters.endDate);
  }
  if (filters?.sentimentLabel && filters.sentimentLabel !== 'all') {
    params.append('sentimentLabel', filters.sentimentLabel);
  }

  const queryString = params.toString();
  const url = `/chatroom-listening/sentiment-analysis/${stockId}${queryString ? `?${queryString}` : ''
    }`;

  const response = await apiClient.get<StocksSentimentAnalysis[]>(url);
  return response.data;
};

export const getStocksPriceDataHistory = async (
  apiClient: AxiosInstance,
  stockId: number,
  filters?: {
    startDate?: string;
    endDate?: string;
  }
): Promise<StocksPriceDataHistory[]> => {
  const params = new URLSearchParams();
  if (filters?.startDate) {
    params.append('startDate', filters.startDate);
  }
  if (filters?.endDate) {
    params.append('endDate', filters.endDate);
  }

  const queryString = params.toString();
  const url = `/chatroom-listening/price-data-history/${stockId}${queryString ? ` ?${queryString}` : ''
    }`;

  const response = await apiClient.get<StocksPriceDataHistory[]>(url);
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

export const getChatroomStocksChatSentiments = async (
  apiClient: AxiosInstance,
  stockId: number,
  filters?: {
    startDate?: string;
    endDate?: string;
  }
): Promise<ChatroomStocksChatSentiments[]> => {
  const params = new URLSearchParams();
  if (filters?.startDate) {
    params.append('startDate', filters.startDate);
  }
  if (filters?.endDate) {
    params.append('endDate', filters.endDate);
  }

  const queryString = params.toString();
  const url = `/chatroom-listening/chat-sentiments/${stockId}${queryString ? `?${queryString}` : ''
    }`;

  const response = await apiClient.get<ChatroomStocksChatSentiments[]>(url);
  return response.data;
};

// AI Chatbot Sentiment API
// Using shared types to ensure consistency with Research Copilot
import { ChatRequestPayload, ChatResponse } from '@ef-workspace/shared-utility';

export const postChatSentiment = async (
  apiClient: AxiosInstance,
  request: ChatRequestPayload
): Promise<ChatResponse> => {
  const response = await apiClient.post<ChatResponse>(
    `/ai-integration/chat/sentiment`,
    request
  );
  return response.data;
};
