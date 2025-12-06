import { StocksFundamentalsBalance } from '@ef-workspace/shared-utility';
import { fundamentalsQueries } from '../../api/fundamentals';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useStocksFundamentalsBalance = (stockId: number) => {
  const query = fundamentalsQueries.balance(stockId);
  return useApiQuery<StocksFundamentalsBalance[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!stockId,
    }
  );
};

