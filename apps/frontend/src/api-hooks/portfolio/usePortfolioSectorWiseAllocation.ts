import { PortfolioSectorWiseStocksAllocation } from '@ef-workspace/shared-utility';
import { portfolioQueries } from '../../api/portfolio';
import { usePortfolioQueryWithAutoRefresh } from '../../hooks/usePortfolioQueryWithAutoRefresh';

export const usePortfolioSectorWiseAllocation = (portfolioId: number) => {
  const query = portfolioQueries.sectorWiseAllocation(portfolioId);
  return usePortfolioQueryWithAutoRefresh<PortfolioSectorWiseStocksAllocation[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!portfolioId,
    }
  );
};
