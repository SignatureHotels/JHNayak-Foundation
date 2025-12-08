import { StocksPriceTrendAnalysis } from '@ef-workspace/shared-utility';
import { fundamentalsQueries } from '../../api/fundamentals';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useStocksPriceTrendAnalysis = (
  stockId: number,
  enabled = true
) => {
  const query = fundamentalsQueries.priceTrendAnalysis(stockId);
  return useApiQuery<StocksPriceTrendAnalysis[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!stockId && enabled,
    }
  );
};

