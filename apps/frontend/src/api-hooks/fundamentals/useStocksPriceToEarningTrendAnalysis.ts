import { StocksPriceToEarningTrendAnalysis } from '@ef-workspace/shared-utility';
import { fundamentalsQueries } from '../../api/fundamentals';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useStocksPriceToEarningTrendAnalysis = (stockId: number) => {
  const query = fundamentalsQueries.priceToEarningTrendAnalysis(stockId);
  return useApiQuery<StocksPriceToEarningTrendAnalysis[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!stockId,
    }
  );
};

