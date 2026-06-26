import { AxiosInstance } from 'axios';
import {
  getAiNewsSummary,
  getAiTechnicalOutlook,
  getEnhancedCompositeSignals,
  getTechnicalEvents,
  getTechnicalIndicatorAnalysis,
  getTechnicalSentimentDaily,
} from './technical-indicator';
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
  enhancedCompositeSignals: (
    stockId: number,
    timeframe = '1D',
    limit = 10
  ) => ({
    queryKey: TECHNICAL_INDICATOR_QUERY_KEYS.ENHANCED_COMPOSITE_SIGNALS(
      stockId,
      timeframe,
      limit
    ),
    queryFn: (apiClient: AxiosInstance) =>
      getEnhancedCompositeSignals(apiClient, stockId, timeframe, limit),
  }),
  aiTechnicalOutlook: (stockId: number, timeframe = '1D') => ({
    queryKey: TECHNICAL_INDICATOR_QUERY_KEYS.AI_TECHNICAL_OUTLOOK(
      stockId,
      timeframe
    ),
    queryFn: (apiClient: AxiosInstance) =>
      getAiTechnicalOutlook(apiClient, stockId, timeframe),
  }),
  newsSummary: (stockId: number) => ({
    queryKey: TECHNICAL_INDICATOR_QUERY_KEYS.NEWS_SUMMARY(stockId),
    queryFn: (apiClient: AxiosInstance) =>
      getAiNewsSummary(apiClient, stockId),
  }),
  events: (stockId: number, limit = 1) => ({
    queryKey: TECHNICAL_INDICATOR_QUERY_KEYS.EVENTS(stockId, limit),
    queryFn: (apiClient: AxiosInstance) =>
      getTechnicalEvents(apiClient, stockId, limit),
  }),
};
