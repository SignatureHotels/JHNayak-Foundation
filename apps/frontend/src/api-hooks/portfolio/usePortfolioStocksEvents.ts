import { PortfolioStocksEvents } from '@ef-workspace/shared-utility';
import { portfolioQueries } from '../../api/portfolio';
import { usePortfolioQueryWithAutoRefresh } from '../../hooks/usePortfolioQueryWithAutoRefresh';

export const usePortfolioStocksEvents = (portfolioId: number) => {
  const query = portfolioQueries.stocksEvents(portfolioId);
  return usePortfolioQueryWithAutoRefresh<PortfolioStocksEvents[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!portfolioId,
    }
  );
};

