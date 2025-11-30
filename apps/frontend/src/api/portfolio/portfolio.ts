import { AxiosInstance } from 'axios';
import {
  PortfolioSectorWiseStocksAllocation,
  PortfolioStocksMarketNews,
} from '@ef-workspace/shared-utility';

export const getPortfolioNews = async (
  apiClient: AxiosInstance,
  portfolioId: number
): Promise<PortfolioStocksMarketNews[]> => {
  const response = await apiClient.get<PortfolioStocksMarketNews[]>(
    `/portfolio/news/${portfolioId}`
  );
  return response.data;
};

export const getPortfolioSectorWiseAllocation = async (
  apiClient: AxiosInstance,
  portfolioId: number
): Promise<PortfolioSectorWiseStocksAllocation[]> => {
  const response = await apiClient.get<PortfolioSectorWiseStocksAllocation[]>(
    `/portfolio/sector-wise-allocation/${portfolioId}`
  );
  return response.data;
};
