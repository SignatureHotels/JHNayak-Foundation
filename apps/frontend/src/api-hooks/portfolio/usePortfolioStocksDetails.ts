import { PortfolioStocksDetails } from '@ef-workspace/shared-utility';
import { portfolioQueries } from '../../api/portfolio';
import { useApiQuery } from '../../hooks/useApiQuery';

export const usePortfolioStocksDetails = (portfolioId: number) => {
  const query = portfolioQueries.stocksDetails(portfolioId);
  return useApiQuery<PortfolioStocksDetails[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!portfolioId,
    }
  );
};

