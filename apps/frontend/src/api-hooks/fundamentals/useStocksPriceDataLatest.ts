import { StocksPriceDataLatest } from '@ef-workspace/shared-utility';
import { fundamentalsQueries } from '../../api/fundamentals';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useStocksPriceDataLatest = (
  stockId: number,
  enabled = true
) => {
  const query = fundamentalsQueries.priceDataLatest(stockId);
  return useApiQuery<StocksPriceDataLatest | null>(
    query.queryKey,
    query.queryFn,
    true,
    {
      enabled: !!stockId && enabled,
    }
  );
};

