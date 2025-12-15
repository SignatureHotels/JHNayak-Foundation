import {
  StocksPriceToEarningMetricType,
  StocksPriceToEarningTrendAnalysis,
} from '@ef-workspace/shared-utility';
import { fundamentalsQueries } from '../../api/fundamentals';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useStocksPriceToEarningTrendAnalysis = (
  stockId: number,
  metricType?: StocksPriceToEarningMetricType,
  enabled = true
) => {
  const query = fundamentalsQueries.priceToEarningTrendAnalysis(
    stockId,
    metricType
  );
  return useApiQuery<StocksPriceToEarningTrendAnalysis[]>(
    query.queryKey,
    query.queryFn,
    true,
    {
      enabled: !!stockId && enabled,
    }
  );
};

