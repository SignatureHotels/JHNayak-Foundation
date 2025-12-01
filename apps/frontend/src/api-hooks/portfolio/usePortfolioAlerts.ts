import { PortfolioStocksMarketAlerts } from '@ef-workspace/shared-utility';
import { portfolioQueries } from '../../api/portfolio';
import { usePortfolioQueryWithAutoRefresh } from '../../hooks/usePortfolioQueryWithAutoRefresh';

export const usePortfolioAlerts = (portfolioId: number) => {
  const query = portfolioQueries.alerts(portfolioId);
  return usePortfolioQueryWithAutoRefresh<PortfolioStocksMarketAlerts[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!portfolioId,
    }
  );
};

