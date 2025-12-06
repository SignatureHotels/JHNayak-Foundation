import { StocksFundamentalsValuation } from '@ef-workspace/shared-utility';
import { fundamentalsQueries } from '../../api/fundamentals';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useStocksFundamentalsValuation = (stockId: number) => {
  const query = fundamentalsQueries.valuation(stockId);
  return useApiQuery<StocksFundamentalsValuation[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!stockId,
    }
  );
};

