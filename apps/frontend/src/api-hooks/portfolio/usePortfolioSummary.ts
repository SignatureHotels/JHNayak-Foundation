import { PortfolioSummary } from '@ef-workspace/shared-utility';
import { portfolioQueries } from '../../api/portfolio';
import { useApiQuery } from '../../hooks/useApiQuery';

export const usePortfolioSummary = (portfolioId: number, options?: { enabled?: boolean }) => {
  const query = portfolioQueries.summary(portfolioId);
  return useApiQuery<PortfolioSummary[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: options?.enabled !== undefined ? options.enabled : !!portfolioId,
      staleTime: 60000,
    }
  );
};

