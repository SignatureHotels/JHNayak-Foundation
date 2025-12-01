import { PortfolioStocksMarketNews } from '@ef-workspace/shared-utility';
import { portfolioQueries } from '../../api/portfolio';
import { usePortfolioQueryWithAutoRefresh } from '../../hooks/usePortfolioQueryWithAutoRefresh';

export const usePortfolioNews = (portfolioId: number) => {
  const query = portfolioQueries.news(portfolioId);
  return usePortfolioQueryWithAutoRefresh<PortfolioStocksMarketNews[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: !!portfolioId,
    }
  );
};

