import { AxiosInstance } from 'axios';
import {
  getStocksChatroomFilters,
  getStocksSentimentAnalysis,
  getStocksPriceDataHistory,
  getStocksWordCloudMetrics,
  getChatroomStocksAlerts,
  getChatroomAiChatInteractions,
  getChatroomStocksNewsChat,
  getChatroomStocksChatSentiments,
  getStocksSentimentLatest,
} from './chatroom-listening';
import { CHATROOM_LISTENING_QUERY_KEYS } from './query-constants';

export const chatroomListeningQueries = {
  filters: () => ({
    queryKey: CHATROOM_LISTENING_QUERY_KEYS.STOCKS_CHATROOM_FILTERS(),
    queryFn: (apiClient: AxiosInstance) => getStocksChatroomFilters(apiClient),
  }),
  sentimentAnalysis: (
    stockId: number,
    filters?: {
      startDate?: string;
      endDate?: string;
      sentimentLabel?: string;
    }
  ) => ({
    queryKey: CHATROOM_LISTENING_QUERY_KEYS.STOCKS_SENTIMENT_ANALYSIS(
      stockId,
      filters
    ),
    queryFn: (apiClient: AxiosInstance) =>
      getStocksSentimentAnalysis(apiClient, stockId, filters),
  }),
  priceDataHistory: (
    stockId: number,
    filters?: { startDate?: string; endDate?: string }
  ) => ({
    queryKey: CHATROOM_LISTENING_QUERY_KEYS.STOCKS_PRICE_DATA_HISTORY(
      stockId,
      filters
    ),
    queryFn: (apiClient: AxiosInstance) =>
      getStocksPriceDataHistory(apiClient, stockId, filters),
  }),
  wordCloudMetrics: (stockId: number) => ({
    queryKey: CHATROOM_LISTENING_QUERY_KEYS.STOCKS_WORD_CLOUD_METRICS(stockId),
    queryFn: (apiClient: AxiosInstance) =>
      getStocksWordCloudMetrics(apiClient, stockId),
  }),
  stocksAlerts: (
    stockId: number,
    limit?: number,
    offset?: number,
    filters?: {
      startDate?: string;
      endDate?: string;
      alertType?: string;
      excludeAlertTypes?: string[];
    }
  ) => ({
    queryKey: CHATROOM_LISTENING_QUERY_KEYS.CHATROOM_STOCKS_ALERTS(
      stockId,
      limit,
      offset,
      filters // Add filters to query key
    ),
    queryFn: (apiClient: AxiosInstance) =>
      getChatroomStocksAlerts(apiClient, stockId, limit, offset, filters),
  }),
  aiChatInteractions: (stockId: number, limit?: number, offset?: number, sessionId?: string, username?: string, chatbot_mode?: string) => ({
    queryKey: ['chatroom-ai-chat-interactions', stockId, limit, offset, sessionId, username, chatbot_mode],
    queryFn: (apiClient: AxiosInstance) =>
      getChatroomAiChatInteractions(apiClient, stockId, limit, offset, sessionId, username, chatbot_mode),
  }),
  stocksNewsChat: (stockId: number, limit?: number, offset?: number, startDate?: string, endDate?: string) => ({
    queryKey: [
      ...CHATROOM_LISTENING_QUERY_KEYS.CHATROOM_STOCKS_NEWS_CHAT(
        stockId,
        limit,
        offset
      ),
      startDate,
      endDate,
    ],
    queryFn: (apiClient: AxiosInstance) =>
      getChatroomStocksNewsChat(apiClient, stockId, limit, offset, startDate, endDate),
  }),
  stocksChatSentiments: (
    stockId: number,
    filters?: { startDate?: string; endDate?: string }
  ) => ({
    queryKey: CHATROOM_LISTENING_QUERY_KEYS.CHATROOM_STOCKS_CHAT_SENTIMENTS(
      stockId,
      filters
    ),
    queryFn: (apiClient: AxiosInstance) =>
      getChatroomStocksChatSentiments(apiClient, stockId, filters),
  }),
  stocksSentimentLatest: (stockId: number) => ({
    queryKey: CHATROOM_LISTENING_QUERY_KEYS.STOCKS_SENTIMENT_LATEST(stockId),
    queryFn: (apiClient: AxiosInstance) =>
      getStocksSentimentLatest(apiClient, stockId),
  }),
};
