import { StockMetricsDetails } from '@ef-workspace/shared-utility';
import { portfolioQueries } from '../../api/portfolio';
import { usePortfolioQueryWithAutoRefresh } from '../../hooks/usePortfolioQueryWithAutoRefresh';

export const usePortfolioStocksMetricsDetails = (portfolioId: number) => {
  const query = portfolioQueries.stocksMetricsDetails(portfolioId);
  return usePortfolioQueryWithAutoRefresh<StockMetricsDetails[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!portfolioId,
    }
  );
};

