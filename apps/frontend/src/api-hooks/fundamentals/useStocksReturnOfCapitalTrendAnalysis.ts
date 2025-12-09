import { StocksReturnOfCapitalTrendAnalysis } from '@ef-workspace/shared-utility';
import { fundamentalsQueries } from '../../api/fundamentals';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useStocksReturnOfCapitalTrendAnalysis = (
  stockId: number,
  enabled = true
) => {
  const query = fundamentalsQueries.returnOfCapitalTrendAnalysis(stockId);
  return useApiQuery<StocksReturnOfCapitalTrendAnalysis[]>(
    query.queryKey,
    query.queryFn,
    true,
    {
      enabled: !!stockId && enabled,
    }
  );
};

