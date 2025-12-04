import { StockMetricsDetails } from '@ef-workspace/shared-utility';
import { portfolioQueries } from '../../api/portfolio';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useStocksMetricsDetails = (stockId: number) => {
  const query = portfolioQueries.stocksMetricsDetails(stockId);
  return useApiQuery<StockMetricsDetails[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!stockId,
    }
  );
};

