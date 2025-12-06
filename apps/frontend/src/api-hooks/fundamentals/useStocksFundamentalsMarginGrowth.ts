import { StocksFundamentalsMarginGrowth } from '@ef-workspace/shared-utility';
import { fundamentalsQueries } from '../../api/fundamentals';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useStocksFundamentalsMarginGrowth = (stockId: number) => {
  const query = fundamentalsQueries.marginGrowth(stockId);
  return useApiQuery<StocksFundamentalsMarginGrowth[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!stockId,
    }
  );
};

