import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updatePortfolioStockPriority, updateGlobalStockPriority } from '../../api/portfolio/portfolio';
import { useApiClient } from '../../providers/ApiClientProvider';
import { UpdatePortfolioStockPriorityRequest } from '@ef-workspace/shared-utility';
import { useProfile } from '../auth/useAuth';

export const useUpdatePortfolioStockPriority = () => {
    const apiClient = useApiClient();
    const queryClient = useQueryClient();
    const { data: profile } = useProfile();

    return useMutation({
        mutationFn: ({
            portfolioId,
            stockId,
            request,
            isGlobal
        }: {
            portfolioId: number;
            stockId: number;
            request: UpdatePortfolioStockPriorityRequest;
            isGlobal?: boolean;
        }) => {
            if (isGlobal) {
                return updateGlobalStockPriority(apiClient, profile?.user_id || 0, stockId, request) as Promise<any>;
            }
            return updatePortfolioStockPriority(apiClient, portfolioId, stockId, request) as Promise<any>;
        },
        onMutate: async ({ portfolioId, stockId, request }) => {
            // Cancel any outgoing refetches (so they don't overwrite our optimistic update)
            await queryClient.cancelQueries({ queryKey: ['portfolio'] });
            await queryClient.cancelQueries({ queryKey: ['global-watchlist'] });

            // Snapshot the previous values
            const previousStocksDetails = queryClient.getQueryData(['portfolio', 'stocks-details', portfolioId]);

            // Optimistically update portfolio stocks details
            if (portfolioId) {
                queryClient.setQueryData(['portfolio', 'stocks-details', portfolioId], (old: any) => {
                    if (!old) return old;
                    return old.map((stock: any) =>
                        stock.stock_id === stockId ? { ...stock, priority: request.priority } : stock
                    );
                });
            }

            // Optimistically update global watchlist (it can have multiple cache entries for different filters/countries)
            queryClient.setQueriesData({ queryKey: ['global-watchlist'] }, (old: any) => {
                if (!old) return old;
                return old.map((stock: any) =>
                    stock.stock_id === stockId ? { ...stock, priority: request.priority } : stock
                );
            });

            return { previousStocksDetails };
        },
        onError: (err, variables, context: any) => {
            // Rollback to the previous state on error
            if (context?.previousStocksDetails) {
                queryClient.setQueryData(
                    ['portfolio', 'stocks-details', variables.portfolioId],
                    context.previousStocksDetails
                );
            }
        },
        onSettled: (data, error, variables) => {
            // Invalidate all portfolio-related queries to ensure data consistency
            queryClient.invalidateQueries({
                queryKey: ['portfolio'],
            });
            queryClient.invalidateQueries({
                queryKey: ['global-watchlist'],
            });
            // Also invalidate summaries as priority might affect calculated fields if any
            queryClient.invalidateQueries({
                queryKey: ['portfolio', 'summary'],
            });
            queryClient.invalidateQueries({
                queryKey: ['portfolio', 'market-summary'],
            });
        },
    });
};
