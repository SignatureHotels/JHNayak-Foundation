import { StocksRevenueBySegmentTrendAnalysis } from '@ef-workspace/shared-utility';
import { fundamentalsQueries } from '../../api/fundamentals';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useStocksRevenueBySegmentTrendAnalysis = (stockId: number) => {
  const query = fundamentalsQueries.revenueBySegmentTrendAnalysis(stockId);
  return useApiQuery<StocksRevenueBySegmentTrendAnalysis[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!stockId,
    }
  );
};

