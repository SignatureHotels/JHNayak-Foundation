import {
  StocksFreeCashFlowMetricType,
  StocksFreeCashFlowTrendAnalysis,
} from '@ef-workspace/shared-utility';
import { fundamentalsQueries } from '../../api/fundamentals';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useStocksFreeCashFlowTrendAnalysis = (
  stockId: number,
  metricType?: StocksFreeCashFlowMetricType,
  enabled = true
) => {
  const query = fundamentalsQueries.freeCashFlowTrendAnalysis(
    stockId,
    metricType
  );
  return useApiQuery<StocksFreeCashFlowTrendAnalysis[]>(
    query.queryKey,
    query.queryFn,
    true,
    {
      enabled: !!stockId && enabled,
    }
  );
};

