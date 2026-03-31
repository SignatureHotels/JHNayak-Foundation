import { PortfolioSectorWiseStocksAllocation } from '@ef-workspace/shared-utility';
import { portfolioQueries } from '../../api/portfolio';
import { useApiQuery } from '../../hooks/useApiQuery';

export const usePortfolioSectorWiseAllocation = (portfolioId: number, options?: { enabled?: boolean }) => {
  const query = portfolioQueries.sectorWiseAllocation(portfolioId);
  return useApiQuery<PortfolioSectorWiseStocksAllocation[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: options?.enabled !== undefined ? options.enabled : !!portfolioId,
    }
  );
};
