import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useApiClient } from '../../providers/ApiClientProvider';
import { addStocksToPortfolio } from '../../api/portfolio/portfolio';

export const useAddStocksToPortfolio = () => {
  const apiClient = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      tickers,
      catalog_ids,
      canonical_tickers
    }: {
      id: number;
      tickers: string[];
      catalog_ids?: string[];
      canonical_tickers?: string[]
    }) =>
      addStocksToPortfolio(apiClient, id, { tickers, catalog_ids, canonical_tickers }),
    onSuccess: (data: any, variables) => {
      const { id: portfolioId } = variables;
      const existingMetadata = data?.existingMetadata || [];

      if (existingMetadata.length > 0) {
        // Optimistically update the infinite queries for the portfolio
        const newStocks = existingMetadata.map((stock: any) => ({
          stock_id: Math.random() * -1000, // Temporary ID
          ticker: stock.ticker,
          company_name: stock.companyName,
          country_name_display: stock.marketName,
          action: 'Inactive',
          quantity: 0,
          avg_buy_price: 0,
          currency_code: 'USD',
          sentiment_score: null,
          day_price_change_pct: null,
          last_price: null,
          priority: 0,
          last_updated: new Date().toISOString(),
        }));

        const updateInfiniteData = (old: any) => {
          if (!old || !old.pages) return old;
          
          // Add to the first page
          const newPages = [...old.pages];
          if (newPages.length > 0) {
            newPages[0] = {
              ...newPages[0],
              data: [...newStocks, ...newPages[0].data],
            };
          }
          return { ...old, pages: newPages };
        };

        // Update portfolio-specific cache
        queryClient.setQueryData(['portfolio', 'stocks-details', 'infinite', portfolioId], updateInfiniteData);
        
        // Update user-wide cache (market view)
        queryClient.setQueriesData({ queryKey: ['user', 'stocks-details', 'infinite'] }, updateInfiniteData);
      }

      // Invalidate relevant queries to refresh with real data
      queryClient.invalidateQueries({ queryKey: ['user-portfolios'] });
      queryClient.invalidateQueries({ queryKey: ['portfolio'] });
      queryClient.invalidateQueries({ queryKey: ['user'] });
      queryClient.invalidateQueries({ queryKey: ['global-watchlist'] });
      queryClient.invalidateQueries({ queryKey: ['portfolio', 'active-markets'] });
    },
  });
};
