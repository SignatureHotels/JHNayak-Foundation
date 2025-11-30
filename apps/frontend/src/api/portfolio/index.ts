import { AxiosInstance } from 'axios';
import { getPortfolioSectorWiseAllocation } from './portfolio';
import { PORTFOLIO_QUERY_KEYS } from './query-constants';

export const portfolioQueries = {
  sectorWiseAllocation: (portfolioId: number) => ({
    queryKey:
      PORTFOLIO_QUERY_KEYS.PORTFOLIO_SECTOR_WISE_ALLOCATION(portfolioId),
    queryFn: (apiClient: AxiosInstance) =>
      getPortfolioSectorWiseAllocation(apiClient, portfolioId),
  }),
};
