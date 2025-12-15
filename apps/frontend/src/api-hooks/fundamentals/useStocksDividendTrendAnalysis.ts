import { StocksDividendTrendAnalysis } from '@ef-workspace/shared-utility';
import { fundamentalsQueries } from '../../api/fundamentals';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useStocksDividendTrendAnalysis = (
  stockId: number,
  enabled = true
) => {
  const query = fundamentalsQueries.dividendTrendAnalysis(stockId);
  return useApiQuery<StocksDividendTrendAnalysis[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!stockId && enabled,
    }
  );
};

