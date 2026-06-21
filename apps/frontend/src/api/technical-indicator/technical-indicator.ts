import { AxiosInstance } from 'axios';
import { TechnicalIndicatorAnalysis, TechnicalSentimentDaily } from '@ef-workspace/shared-utility';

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
