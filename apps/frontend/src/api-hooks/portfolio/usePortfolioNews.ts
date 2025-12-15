import { PortfolioStocksMarketNews } from '@ef-workspace/shared-utility';
import { portfolioQueries } from '../../api/portfolio';
import { useApiQuery } from '../../hooks/useApiQuery';

export const usePortfolioNews = (
  portfolioId: number,
  shouldFetchWhenInView = false
) => {
  const query = portfolioQueries.news(portfolioId);
  return useApiQuery<PortfolioStocksMarketNews[]>(
    query.queryKey,
    query.queryFn,
    shouldFetchWhenInView,
    {
      enabled: !!portfolioId,
    }
  );
};

