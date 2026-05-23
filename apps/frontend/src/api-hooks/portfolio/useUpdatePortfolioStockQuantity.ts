import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useApiClient } from '../../providers/ApiClientProvider';
import { updatePortfolioStockQuantity } from '../../api/portfolio/portfolio';
import { UpdatePortfolioStockQuantityRequest } from '@ef-workspace/shared-utility';

/**
 * Hook to update portfolio stock quantity
 * This is a mutation hook that updates the quantity and invalidates related queries
 */
export const useUpdatePortfolioStockQuantity = () => {
  const apiClient = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      portfolioId,
      stockId,
      updateRequest,
    }: {
      portfolioId: number;
      stockId: number;
      updateRequest: UpdatePortfolioStockQuantityRequest;
    }) => {
      if (!apiClient) {
        throw new Error('API client cannot be empty');
      }
      return updatePortfolioStockQuantity(
        apiClient,
        portfolioId,
        stockId,
        updateRequest
      );
    },
    onSuccess: () => {
      // Quantity is synced across all of the user's holdings for this stock — refresh all related caches.
      void queryClient.invalidateQueries({ queryKey: ['portfolio', 'stocks-details'] });
      void queryClient.invalidateQueries({ queryKey: ['portfolio', 'summary'] });
      void queryClient.invalidateQueries({
        queryKey: ['portfolio', 'sector-wise-allocation'],
      });
      void queryClient.invalidateQueries({
        queryKey: ['portfolio', 'benchmark-drawdown-trend'],
      });
      void queryClient.invalidateQueries({ queryKey: ['portfolio', 'market-summary'] });
      void queryClient.invalidateQueries({
        queryKey: ['portfolio', 'holdings-identifiers'],
      });
      void queryClient.invalidateQueries({ queryKey: ['global-watchlist'] });
    },
  });
};

