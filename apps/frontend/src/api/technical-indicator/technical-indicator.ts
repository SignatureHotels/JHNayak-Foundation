import { AxiosInstance } from 'axios';
import {
  EnhancedCompositeSignal,
  TechnicalAiNewsSummary,
  TechnicalAiOutlook,
  TechnicalAiEvent,
  TechnicalAlphaScore,
  TechnicalIndicatorAnalysis,
  TechnicalSentimentDaily,
  TechnicalSentimentScore,
  TechnicalNewsScore,
  TechnicalEventsScore,
} from '@ef-workspace/shared-utility';

export const getTechnicalSentimentDaily = async (
  apiClient: AxiosInstance,
  stockId: number,
  days = 30
): Promise<TechnicalSentimentDaily[]> => {
  const response = await apiClient.get<TechnicalSentimentDaily[]>(
    '/technical-indicator/sentiment-daily',
    { params: { stockId, days } }
  );
  return response.data;
};

export const getTechnicalIndicatorAnalysis = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<TechnicalIndicatorAnalysis[]> => {
  const response = await apiClient.get<TechnicalIndicatorAnalysis[]>(
    '/technical-indicator/analysis',
    { params: { stockId } }
  );
  return response.data;
};

export const getEnhancedCompositeSignals = async (
  apiClient: AxiosInstance,
  stockId: number,
  timeframe = '1D',
  limit = 10
): Promise<EnhancedCompositeSignal[]> => {
  const response = await apiClient.get<EnhancedCompositeSignal[]>(
    '/technical-indicator/enhanced-composite-signals',
    { params: { stockId, timeframe, limit } }
  );
  return response.data;
};

export const getAiTechnicalOutlook = async (
  apiClient: AxiosInstance,
  stockId: number,
  timeframe = '1D'
): Promise<TechnicalAiOutlook | null> => {
  const response = await apiClient.get<TechnicalAiOutlook | null>(
    '/technical-indicator/ai-technical-outlook',
    { params: { stockId, timeframe } }
  );
  return response.data;
};

export const getAiNewsSummary = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<TechnicalAiNewsSummary | null> => {
  const response = await apiClient.get<TechnicalAiNewsSummary | null>(
    '/technical-indicator/news-summary',
    { params: { stockId } }
  );
  return response.data;
};

export const getTechnicalEvents = async (
  apiClient: AxiosInstance,
  stockId: number,
  limit = 1
): Promise<TechnicalAiEvent[]> => {
  const response = await apiClient.get<TechnicalAiEvent[]>(
    '/technical-indicator/events',
    { params: { stockId, limit } }
  );
  return response.data;
};

export const getAlphaScore = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<TechnicalAlphaScore | null> => {
  const response = await apiClient.get<TechnicalAlphaScore | null>(
    '/technical-indicator/alpha-score',
    { params: { stockId } }
  );
  return response.data;
};

export const getTechnicalSentimentScore = async (
  apiClient: AxiosInstance,
  stockId: number,
  days = 30
): Promise<TechnicalSentimentScore[]> => {
  const response = await apiClient.get<TechnicalSentimentScore[]>(
    '/technical-indicator/sentiment-score',
    { params: { stockId, days } }
  );
  return response.data;
};

export const getTechnicalNewsScore = async (
  apiClient: AxiosInstance,
  stockId: number,
  days = 30
): Promise<TechnicalNewsScore[]> => {
  const response = await apiClient.get<TechnicalNewsScore[]>(
    '/technical-indicator/news-score',
    { params: { stockId, days } }
  );
  return response.data;
};

export const getTechnicalEventsScore = async (
  apiClient: AxiosInstance,
  stockId: number,
  days = 30
): Promise<TechnicalEventsScore[]> => {
  const response = await apiClient.get<TechnicalEventsScore[]>(
    '/technical-indicator/events-score',
    { params: { stockId, days } }
  );
  return response.data;
};
