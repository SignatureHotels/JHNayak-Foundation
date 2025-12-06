import { StocksFundamentalsAiAnalysis } from '@ef-workspace/shared-utility';
import { fundamentalsQueries } from '../../api/fundamentals';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useStocksFundamentalsAiAnalysis = (stockId: number) => {
  const query = fundamentalsQueries.aiAnalysis(stockId);
  return useApiQuery<StocksFundamentalsAiAnalysis[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!stockId,
    }
  );
};

