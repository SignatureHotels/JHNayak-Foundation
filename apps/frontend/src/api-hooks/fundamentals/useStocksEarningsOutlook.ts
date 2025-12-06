import { StocksEarningsOutlook } from '@ef-workspace/shared-utility';
import { fundamentalsQueries } from '../../api/fundamentals';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useStocksEarningsOutlook = (stockId: number) => {
  const query = fundamentalsQueries.earningsOutlook(stockId);
  return useApiQuery<StocksEarningsOutlook[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!stockId,
    }
  );
};

