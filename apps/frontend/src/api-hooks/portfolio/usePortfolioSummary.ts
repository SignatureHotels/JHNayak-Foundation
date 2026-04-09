import { PortfolioSummary } from '@ef-workspace/shared-utility';
import { portfolioQueries } from '../../api/portfolio';
import { useApiQuery } from '../../hooks/useApiQuery';
import { ApiQueryOptions } from '../../utils/types';

export const usePortfolioSummary = (portfolioId: number, options?: ApiQueryOptions<PortfolioSummary[], Error>) => {
  const query = portfolioQueries.summary(portfolioId);
  return useApiQuery<PortfolioSummary[], Error>(
    query.queryKey,
    query.queryFn,
    false,
    {
      ...options,
      enabled: options?.enabled !== undefined ? options.enabled : !!portfolioId,
    }
  );
};

