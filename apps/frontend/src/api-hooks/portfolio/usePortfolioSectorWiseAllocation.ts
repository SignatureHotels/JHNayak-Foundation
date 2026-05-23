import { PortfolioSectorWiseStocksAllocation } from '@ef-workspace/shared-utility';
import { portfolioQueries } from '../../api/portfolio';
import { useApiQuery } from '../../hooks/useApiQuery';

export const usePortfolioSectorWiseAllocation = (
  portfolioId: number,
  shouldFetchWhenInView = false,
  options?: { enabled?: boolean; userId?: number }
) => {
  const query = portfolioQueries.sectorWiseAllocation(
    portfolioId,
    options?.userId
  );
  return useApiQuery<PortfolioSectorWiseStocksAllocation[]>(
    query.queryKey,
    query.queryFn,
    shouldFetchWhenInView,
    {
      enabled: options?.enabled !== undefined ? options.enabled : !!portfolioId,
    }
  );
};
