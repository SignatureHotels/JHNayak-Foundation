import { StocksEbitdaTrendAnalysis } from '@ef-workspace/shared-utility';
import { fundamentalsQueries } from '../../api/fundamentals';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useStocksEbitdaTrendAnalysis = (
  stockId: number,
  enabled = true
) => {
  const query = fundamentalsQueries.ebitdaTrendAnalysis(stockId);
  return useApiQuery<StocksEbitdaTrendAnalysis[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!stockId && enabled,
    }
  );
};

