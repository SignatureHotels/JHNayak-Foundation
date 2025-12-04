import { PortfolioStocksEvents } from '@ef-workspace/shared-utility';
import { portfolioQueries } from '../../api/portfolio';
import { useApiQuery } from '../../hooks/useApiQuery';

export const usePortfolioStocksEvents = (portfolioId: number) => {
  const query = portfolioQueries.stocksEvents(portfolioId);
  return useApiQuery<PortfolioStocksEvents[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!portfolioId,
    }
  );
};

