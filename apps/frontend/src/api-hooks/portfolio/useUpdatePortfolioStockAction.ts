import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updatePortfolioStockAction, updateGlobalStockAction } from '../../api/portfolio/portfolio';
import { useApiClient } from '../../providers/ApiClientProvider';
import { UpdatePortfolioStockActionRequest } from '@ef-workspace/shared-utility';
import { useProfile } from '../auth/useAuth';

export const useUpdatePortfolioStockAction = () => {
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
            request: UpdatePortfolioStockActionRequest;
            isGlobal?: boolean;
        }) => {
            if (isGlobal) {
                return updateGlobalStockAction(apiClient, profile?.user_id || 0, stockId, request) as Promise<any>;
            }
            return updatePortfolioStockAction(apiClient, portfolioId, stockId, request) as Promise<any>;
        },
        onMutate: async ({ portfolioId, stockId, request }) => {
            // Cancel any outgoing refetches (so they don't overwrite our optimistic update)
            await queryClient.cancelQueries({ queryKey: ['portfolio'] });
            await queryClient.cancelQueries({ queryKey: ['global-watchlist'] });

            // Snapshot the previous values
            const previousStocksDetails = queryClient.getQueryData(['portfolio', 'stocks-details', portfolioId]);
            const previousUserStocksDetails = queryClient.getQueryData(['portfolio', 'user-stocks-details']);

            // Optimistically update portfolio stocks details
            if (portfolioId) {
                queryClient.setQueryData(['portfolio', 'stocks-details', portfolioId], (old: any) => {
                    if (!old) return old;

                    if (request.action === 'Delete') {
                        return old.filter((stock: any) => stock.stock_id !== stockId);
                    }

                    return old.map((stock: any) =>
                        stock.stock_id === stockId ? { ...stock, action: request.action } : stock
                    );
                });
            }

            // Optimistically update global watchlist
            queryClient.setQueriesData({ queryKey: ['global-watchlist'] }, (old: any) => {
                if (!old) return old;

                if (request.action === 'Delete') {
                    return old.filter((stock: any) => stock.stock_id !== stockId);
                }

                return old.map((stock: any) =>
                    stock.stock_id === stockId ? { ...stock, action: request.action } : stock
                );
            });

            // Optimistically update user stocks details (Market view)
            queryClient.setQueryData(['portfolio', 'user-stocks-details'], (old: any) => {
                if (!old) return old;

                if (request.action === 'Delete') {
                    return old.filter((stock: any) => stock.stock_id !== stockId);
                }

                return old.map((stock: any) =>
                    stock.stock_id === stockId ? { ...stock, action: request.action } : stock
                );
            });

            return { previousStocksDetails, previousUserStocksDetails };
        },
        onError: (err, variables, context: any) => {
            // Rollback to the previous state on error
            if (context?.previousStocksDetails) {
                queryClient.setQueryData(
                    ['portfolio', 'stocks-details', variables.portfolioId],
                    context.previousStocksDetails
                );
            }
            if (context?.previousUserStocksDetails) {
                queryClient.setQueryData(
                    ['portfolio', 'user-stocks-details'],
                    context.previousUserStocksDetails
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
            // Also invalidate summaries as action change (bookmark/delete) affects calculated fields
            queryClient.invalidateQueries({
                queryKey: ['portfolio', 'summary'],
            });
            queryClient.invalidateQueries({
                queryKey: ['portfolio', 'market-summary'],
            });
        },
    });
};
