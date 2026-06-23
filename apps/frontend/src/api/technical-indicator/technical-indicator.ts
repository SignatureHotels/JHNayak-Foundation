import { AxiosInstance } from 'axios';
import {
  EnhancedCompositeSignal,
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
