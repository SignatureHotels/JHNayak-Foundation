import { StocksRevenueTrendAnalysis } from '@ef-workspace/shared-utility';
import { fundamentalsQueries } from '../../api/fundamentals';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useStocksRevenueTrendAnalysis = (
  stockId: number,
  enabled = true
) => {
  const query = fundamentalsQueries.revenueTrendAnalysis(stockId);
  return useApiQuery<StocksRevenueTrendAnalysis[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!stockId && enabled,
    }
  );
};

