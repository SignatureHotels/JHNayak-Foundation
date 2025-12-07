import { StocksFundamentalsCashflow } from '@ef-workspace/shared-utility';
import { fundamentalsQueries } from '../../api/fundamentals';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useStocksFundamentalsCashflow = (stockId: number) => {
  const query = fundamentalsQueries.cashflow(stockId);
  return useApiQuery<StocksFundamentalsCashflow[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!stockId,
    }
  );
};

