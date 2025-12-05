import { PortfolioStocksMarketAlerts } from '@ef-workspace/shared-utility';
import { portfolioQueries } from '../../api/portfolio';
import { useApiQuery } from '../../hooks/useApiQuery';

export const usePortfolioAlerts = (portfolioId: number) => {
  const query = portfolioQueries.alerts(portfolioId);
  return useApiQuery<PortfolioStocksMarketAlerts[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!portfolioId,
    }
  );
};

