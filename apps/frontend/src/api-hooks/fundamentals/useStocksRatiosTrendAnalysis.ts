import { StocksRatiosTrendAnalysis } from '@ef-workspace/shared-utility';
import { fundamentalsQueries } from '../../api/fundamentals';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useStocksRatiosTrendAnalysis = (
  stockId: number,
  metricType?: string,
  enabled = true
) => {
  const query = fundamentalsQueries.ratiosTrendAnalysis(stockId, metricType);
  return useApiQuery<StocksRatiosTrendAnalysis[]>(
    query.queryKey,
    query.queryFn,
    true,
    {
      enabled: !!stockId && enabled,
    }
  );
};

