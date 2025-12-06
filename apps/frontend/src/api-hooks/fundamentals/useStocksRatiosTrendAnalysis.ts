import { StocksRatiosTrendAnalysis } from '@ef-workspace/shared-utility';
import { fundamentalsQueries } from '../../api/fundamentals';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useStocksRatiosTrendAnalysis = (stockId: number) => {
  const query = fundamentalsQueries.ratiosTrendAnalysis(stockId);
  return useApiQuery<StocksRatiosTrendAnalysis[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!stockId,
    }
  );
};

