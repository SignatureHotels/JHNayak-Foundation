import { CompanyInsiderTrading } from '@ef-workspace/shared-utility';
import { fundamentalsQueries } from '../../api/fundamentals';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useCompanyInsiderTrading = (stockId: number) => {
  const query = fundamentalsQueries.insiderTrading(stockId);
  return useApiQuery<CompanyInsiderTrading[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!stockId,
    }
  );
};

