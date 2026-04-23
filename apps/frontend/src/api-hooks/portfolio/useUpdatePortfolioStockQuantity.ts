import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useApiClient } from '../../providers/ApiClientProvider';
import { updatePortfolioStockQuantity } from '../../api/portfolio/portfolio';
import { UpdatePortfolioStockQuantityRequest } from '@ef-workspace/shared-utility';
import { PORTFOLIO_QUERY_KEYS } from '../../api/portfolio/query-constants';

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
    onSuccess: (data, variables) => {
      // Invalidate the portfolio stocks details query to refetch updated data
      // This ensures the grid shows the latest quantity after update
      if (data.portfolio_id) {
        queryClient.invalidateQueries({
          queryKey: PORTFOLIO_QUERY_KEYS.PORTFOLIO_STOCKS_DETAILS(
            data.portfolio_id
          ),
        });
        
        // Also invalidate the portfolio summary to update the cards (Total Value, etc.)
        queryClient.invalidateQueries({
          queryKey: PORTFOLIO_QUERY_KEYS.PORTFOLIO_SUMMARY(data.portfolio_id),
        });

        // Invalidate all market summaries as the update might affect the market view
        queryClient.invalidateQueries({
          queryKey: ['portfolio', 'market-summary'],
        });

        queryClient.invalidateQueries({
          queryKey: ['portfolio', 'holdings-identifiers'],
        });
      }
    },
  });
};

