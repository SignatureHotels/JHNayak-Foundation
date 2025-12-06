import { StocksFreeCashFlowTrendAnalysis } from '@ef-workspace/shared-utility';
import { fundamentalsQueries } from '../../api/fundamentals';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useStocksFreeCashFlowTrendAnalysis = (stockId: number) => {
  const query = fundamentalsQueries.freeCashFlowTrendAnalysis(stockId);
  return useApiQuery<StocksFreeCashFlowTrendAnalysis[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!stockId,
    }
  );
};

