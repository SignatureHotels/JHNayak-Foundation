import { AxiosInstance } from 'axios';
import {
  EnhancedCompositeSignal,
  TechnicalAiNewsSummary,
  TechnicalAiOutlook,
  TechnicalAiEvent,
  TechnicalIndicatorAnalysis,
  TechnicalSentimentDaily,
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
