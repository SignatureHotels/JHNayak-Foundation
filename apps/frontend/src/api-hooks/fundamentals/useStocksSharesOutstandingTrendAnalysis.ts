import { StocksSharesOutstandingTrendAnalysis } from '@ef-workspace/shared-utility';
import { fundamentalsQueries } from '../../api/fundamentals';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useStocksSharesOutstandingTrendAnalysis = (
  stockId: number,
  enabled = true
) => {
  const query = fundamentalsQueries.sharesOutstandingTrendAnalysis(stockId);
  return useApiQuery<StocksSharesOutstandingTrendAnalysis[]>(
    query.queryKey,
    query.queryFn,
    true,
    {
      enabled: !!stockId && enabled,
    }
  );
};

