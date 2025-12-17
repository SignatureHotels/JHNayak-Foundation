import { StocksPriceVolatility } from '@ef-workspace/shared-utility';
import { insightsQueries } from '../../api/insights';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useStocksPriceVolatility = (
  stockId: number,
  period?: '30D' | '60D' | '90D' | null,
  isEnabled = true
) => {
  const query = insightsQueries.stocksPriceVolatility(stockId, period || undefined);
  return useApiQuery<StocksPriceVolatility[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!stockId && isEnabled,
    }
  );
};

