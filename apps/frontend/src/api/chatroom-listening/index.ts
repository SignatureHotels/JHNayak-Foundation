import { AxiosInstance } from 'axios';
import {
  getStocksChatroomFilters,
  getStocksSentimentAnalysis,
  getStocksPriceDataHistory,
  getStocksWordCloudMetrics,
  getChatroomStocksAlerts,
  getChatroomAiChatInteractions,
  getChatroomStocksNewsChat,
} from './chatroom-listening';
import { CHATROOM_LISTENING_QUERY_KEYS } from './query-constants';

export const chatroomListeningQueries = {
  filters: () => ({
    queryKey: CHATROOM_LISTENING_QUERY_KEYS.STOCKS_CHATROOM_FILTERS(),
    queryFn: (apiClient: AxiosInstance) => getStocksChatroomFilters(apiClient),
  }),
  sentimentAnalysis: (stockId: number) => ({
    queryKey:
      CHATROOM_LISTENING_QUERY_KEYS.STOCKS_SENTIMENT_ANALYSIS(stockId),
    queryFn: (apiClient: AxiosInstance) =>
      getStocksSentimentAnalysis(apiClient, stockId),
  }),
  priceDataHistory: (stockId: number) => ({
    queryKey: CHATROOM_LISTENING_QUERY_KEYS.STOCKS_PRICE_DATA_HISTORY(stockId),
    queryFn: (apiClient: AxiosInstance) =>
      getStocksPriceDataHistory(apiClient, stockId),
  }),
  wordCloudMetrics: (stockId: number) => ({
    queryKey: CHATROOM_LISTENING_QUERY_KEYS.STOCKS_WORD_CLOUD_METRICS(stockId),
    queryFn: (apiClient: AxiosInstance) =>
      getStocksWordCloudMetrics(apiClient, stockId),
  }),
  stocksAlerts: (stockId: number) => ({
    queryKey: CHATROOM_LISTENING_QUERY_KEYS.CHATROOM_STOCKS_ALERTS(stockId),
    queryFn: (apiClient: AxiosInstance) =>
      getChatroomStocksAlerts(apiClient, stockId),
  }),
  aiChatInteractions: (stockId: number) => ({
    queryKey:
      CHATROOM_LISTENING_QUERY_KEYS.CHATROOM_AI_CHAT_INTERACTIONS(stockId),
    queryFn: (apiClient: AxiosInstance) =>
      getChatroomAiChatInteractions(apiClient, stockId),
  }),
  stocksNewsChat: (stockId: number) => ({
    queryKey: CHATROOM_LISTENING_QUERY_KEYS.CHATROOM_STOCKS_NEWS_CHAT(stockId),
    queryFn: (apiClient: AxiosInstance) =>
      getChatroomStocksNewsChat(apiClient, stockId),
  }),
};

