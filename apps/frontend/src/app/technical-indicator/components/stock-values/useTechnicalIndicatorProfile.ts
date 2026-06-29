import { AxiosInstance } from 'axios';
import { useApiQuery } from '../../../../hooks/useApiQuery';

export type TechnicalIndicatorProfile = {
  symbol: string;
  volume: number | null;
  averageVolume: number | null;
  marketCap: number | null;
  currency: string | null;
};

export type TechnicalIndicatorPriceHigh = {
  stockId: number;
  highPrice: number | null;
};

const getTechnicalIndicatorProfile = async (
  apiClient: AxiosInstance,
  symbol: string
) => {
  const response = await apiClient.get<TechnicalIndicatorProfile | null>(
    '/technical-indicator/profile',
    {
      params: { symbol },
    }
  );

  return response.data;
};

const getTechnicalIndicatorPriceHigh24h = async (
  apiClient: AxiosInstance,
  stockId: number
) => {
  const response = await apiClient.get<TechnicalIndicatorPriceHigh>(
    '/technical-indicator/price-high-24h',
    {
      params: { stockId },
    }
  );

  return response.data;
};

export const useTechnicalIndicatorProfile = (
  symbol: string,
  enabled = true,
  shouldFetchWhenInView = false
) =>
  useApiQuery<TechnicalIndicatorProfile | null>(
    ['technical-indicator', 'profile', symbol],
    (apiClient) => getTechnicalIndicatorProfile(apiClient, symbol),
    shouldFetchWhenInView,
    {
      enabled: !!symbol && enabled,
    }
  );

export const useTechnicalIndicatorPriceHigh24h = (
  stockId: number,
  enabled = true,
  shouldFetchWhenInView = false
) =>
  useApiQuery<TechnicalIndicatorPriceHigh>(
    ['technical-indicator', 'price-high-24h', stockId],
    (apiClient) => getTechnicalIndicatorPriceHigh24h(apiClient, stockId),
    shouldFetchWhenInView,
    {
      enabled: !!stockId && enabled,
    }
  );
