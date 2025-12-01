import { PortfolioStocksDetails } from '@ef-workspace/shared-utility';
import { portfolioQueries } from '../../api/portfolio';
import { usePortfolioQueryWithAutoRefresh } from '../../hooks/usePortfolioQueryWithAutoRefresh';

export const usePortfolioStocksDetails = (portfolioId: number) => {
  const query = portfolioQueries.stocksDetails(portfolioId);
  return usePortfolioQueryWithAutoRefresh<PortfolioStocksDetails[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!portfolioId,
    }
  );
};

