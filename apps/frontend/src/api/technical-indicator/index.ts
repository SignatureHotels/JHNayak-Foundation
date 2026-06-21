import { AxiosInstance } from 'axios';
import { getTechnicalIndicatorAnalysis, getTechnicalSentimentDaily } from './technical-indicator';
import { TECHNICAL_INDICATOR_QUERY_KEYS } from './query-constants';

export const technicalIndicatorQueries = {
  sentimentDaily: (stockId: number, days = 30) => ({
    queryKey: TECHNICAL_INDICATOR_QUERY_KEYS.SENTIMENT_DAILY(stockId, days),
    queryFn: (apiClient: AxiosInstance) =>
      getTechnicalSentimentDaily(apiClient, stockId, days),
  }),
  indicatorAnalysis: (stockId: number) => ({
    queryKey: TECHNICAL_INDICATOR_QUERY_KEYS.ANALYSIS(stockId),
    queryFn: (apiClient: AxiosInstance) =>
      getTechnicalIndicatorAnalysis(apiClient, stockId),
  }),
};
