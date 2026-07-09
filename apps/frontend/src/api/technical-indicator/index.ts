import { AxiosInstance } from 'axios';
import {
  getAiNewsSummary,
  getAiTechnicalOutlook,
  getAlphaScore,
  getEnhancedCompositeSignals,
  getTechnicalEvents,
  getTechnicalIndicatorAnalysis,
  getTechnicalIndicatorV2,
  getTechnicalSentimentScore,
  getTechnicalNewsScore,
  getTechnicalEventsScore,
  getTechnicalFundamentalGrades,
} from './technical-indicator';
import { TECHNICAL_INDICATOR_QUERY_KEYS } from './query-constants';

export const technicalIndicatorQueries = {
  indicatorV2: (stockId: number, days = 30) => ({
    queryKey: TECHNICAL_INDICATOR_QUERY_KEYS.INDICATOR_V2(stockId, days),
    queryFn: (apiClient: AxiosInstance) =>
      getTechnicalIndicatorV2(apiClient, stockId, days),
  }),
  indicatorAnalysis: (stockId: number, days?: number, metric?: string) => ({
    queryKey: TECHNICAL_INDICATOR_QUERY_KEYS.ANALYSIS(stockId, days, metric),
    queryFn: (apiClient: AxiosInstance) =>
      getTechnicalIndicatorAnalysis(apiClient, stockId, days, metric),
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
  alphaScore: (stockId: number) => ({
    queryKey: TECHNICAL_INDICATOR_QUERY_KEYS.ALPHA_SCORE(stockId),
    queryFn: (apiClient: AxiosInstance) => getAlphaScore(apiClient, stockId),
  }),
  sentimentScore: (stockId: number, days = 30) => ({
    queryKey: TECHNICAL_INDICATOR_QUERY_KEYS.SENTIMENT_SCORE(stockId, days),
    queryFn: (apiClient: AxiosInstance) =>
      getTechnicalSentimentScore(apiClient, stockId, days),
  }),
  newsScore: (stockId: number, days = 30) => ({
    queryKey: TECHNICAL_INDICATOR_QUERY_KEYS.NEWS_SCORE(stockId, days),
    queryFn: (apiClient: AxiosInstance) =>
      getTechnicalNewsScore(apiClient, stockId, days),
  }),
  eventsScore: (stockId: number, days = 30) => ({
    queryKey: TECHNICAL_INDICATOR_QUERY_KEYS.EVENTS_SCORE(stockId, days),
    queryFn: (apiClient: AxiosInstance) =>
      getTechnicalEventsScore(apiClient, stockId, days),
  }),
  fundamentalGrades: (stockId: number, days = 30) => ({
    queryKey: TECHNICAL_INDICATOR_QUERY_KEYS.FUNDAMENTAL_GRADES(stockId, days),
    queryFn: (apiClient: AxiosInstance) =>
      getTechnicalFundamentalGrades(apiClient, stockId, days),
  }),
};
