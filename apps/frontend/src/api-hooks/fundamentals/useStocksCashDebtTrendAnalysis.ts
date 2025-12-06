import { StocksCashDebtTrendAnalysis } from '@ef-workspace/shared-utility';
import { fundamentalsQueries } from '../../api/fundamentals';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useStocksCashDebtTrendAnalysis = (stockId: number) => {
  const query = fundamentalsQueries.cashDebtTrendAnalysis(stockId);
  return useApiQuery<StocksCashDebtTrendAnalysis[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!stockId,
    }
  );
};

