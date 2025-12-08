import { StocksEpsTrendAnalysis } from '@ef-workspace/shared-utility';
import { fundamentalsQueries } from '../../api/fundamentals';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useStocksEpsTrendAnalysis = (
  stockId: number,
  enabled = true
) => {
  const query = fundamentalsQueries.epsTrendAnalysis(stockId);
  return useApiQuery<StocksEpsTrendAnalysis[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!stockId && enabled,
    }
  );
};

