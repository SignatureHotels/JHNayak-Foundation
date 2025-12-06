import { CompanyProfile } from '@ef-workspace/shared-utility';
import { fundamentalsQueries } from '../../api/fundamentals';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useCompanyProfile = (stockId: number) => {
  const query = fundamentalsQueries.companyProfile(stockId);
  return useApiQuery<CompanyProfile | null>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!stockId,
    }
  );
};

