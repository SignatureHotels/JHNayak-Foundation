import { StocksNetIncomeTrendAnalysis } from '@ef-workspace/shared-utility';
import { fundamentalsQueries } from '../../api/fundamentals';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useStocksNetIncomeTrendAnalysis = (
  stockId: number,
  enabled = true
) => {
  const query = fundamentalsQueries.netIncomeTrendAnalysis(stockId);
  return useApiQuery<StocksNetIncomeTrendAnalysis[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!stockId && enabled,
    }
  );
};

