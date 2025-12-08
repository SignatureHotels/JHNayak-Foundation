import { StocksValuationTrendAnalysis } from '@ef-workspace/shared-utility';
import { fundamentalsQueries } from '../../api/fundamentals';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useStocksValuationTrendAnalysis = (
  stockId: number,
  enabled = true
) => {
  const query = fundamentalsQueries.valuationTrendAnalysis(stockId);
  return useApiQuery<StocksValuationTrendAnalysis[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!stockId && enabled,
    }
  );
};

