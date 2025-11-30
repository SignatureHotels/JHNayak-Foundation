import { PortfolioSectorWiseStocksAllocation } from '@ef-workspace/shared-utility';
import { portfolioQueries } from '../../api/portfolio';
import { useApiQuery } from '../../hooks/useApiQuery';

export const usePortfolioSectorWiseAllocation = (portfolioId: number) => {
  const query = portfolioQueries.sectorWiseAllocation(portfolioId);
  return useApiQuery<PortfolioSectorWiseStocksAllocation[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!portfolioId,
    }
  );
};
