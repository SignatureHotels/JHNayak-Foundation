import { AxiosInstance } from 'axios';
import {
  getStocksChatroomFilters,
  getStocksSentimentAnalysis,
  getStocksPriceDataHistory,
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
};

