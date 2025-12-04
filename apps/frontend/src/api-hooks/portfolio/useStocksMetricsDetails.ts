import { StockMetricsDetails } from '@ef-workspace/shared-utility';
import { portfolioQueries } from '../../api/portfolio';
import { usePortfolioQueryWithAutoRefresh } from '../../hooks/usePortfolioQueryWithAutoRefresh';

export const useStocksMetricsDetails = (stockId: number) => {
  const query = portfolioQueries.stocksMetricsDetails(stockId);
  return usePortfolioQueryWithAutoRefresh<StockMetricsDetails[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!stockId,
    }
  );
};

