import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updatePortfolioStockAction, updateGlobalStockAction, updateSystemWideStockAction } from '../../api/portfolio/portfolio';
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
            isGlobal,
            isSystemWide
        }: {
            portfolioId: number;
            stockId: number;
            request: UpdatePortfolioStockActionRequest;
            isGlobal?: boolean;
            isSystemWide?: boolean;
            stock?: any; // Full stock object for optimistic watchlist updates
        }) => {
            if (isSystemWide) {
                return updateSystemWideStockAction(apiClient, stockId, request) as Promise<any>;
            }
            if (isGlobal) {
                return updateGlobalStockAction(apiClient, profile?.user_id || 0, stockId, request) as Promise<any>;
            }
            return updatePortfolioStockAction(apiClient, portfolioId, stockId, request) as Promise<any>;
        },
        onMutate: async ({ portfolioId, stockId, request, stock }) => {
            // Cancel any outgoing refetches (so they don't overwrite our optimistic update)
            await queryClient.cancelQueries({ queryKey: ['portfolio', 'stocks-details', 'infinite'] });
            await queryClient.cancelQueries({ queryKey: ['user', 'stocks-details', 'infinite'] });
            await queryClient.cancelQueries({ queryKey: ['global-watchlist'] });
            await queryClient.cancelQueries({ queryKey: ['portfolio', 'summary'] });
            await queryClient.cancelQueries({ queryKey: ['portfolio', 'market-summary'] });

            // Snapshot the previous values
            // 1. Portfolio-specific
            const previousPortfolioStocks = queryClient.getQueryData(['portfolio', 'stocks-details', 'infinite', portfolioId]);

            // 2. Market View (all possible country caches)
            const previousUserStocks = queryClient.getQueriesData({ queryKey: ['user', 'stocks-details', 'infinite'] });

            // Helper function to update stock in infinite pages structure
            const updateInfiniteData = (old: any) => {
                if (!old || !old.pages) return old;

                return {
                    ...old,
                    pages: old.pages.map((page: any) => ({
                        ...page,
                        data: request.action === 'Delete'
                            ? page.data.filter((stock: any) => stock.stock_id !== stockId)
                            : page.data.map((stock: any) =>
                                stock.stock_id === stockId ? { ...stock, action: request.action } : stock
                            )
                    }))
                };
            };

            // Optimistically update portfolio stocks details
            if (portfolioId) {
                queryClient.setQueryData(['portfolio', 'stocks-details', 'infinite', portfolioId], updateInfiniteData);
            }

            // Optimistically update global watchlist
            queryClient.setQueriesData({ queryKey: ['global-watchlist'] }, (old: any) => {
                // If the action is to bookmark (Active), add to the list if not present
                if (request.action === 'Active') {
                    if (!old) return stock ? [stock] : [];
                    if (Array.isArray(old)) {
                        const exists = old.some((s: any) => s.stock_id === stockId);
                        if (!exists && stock) {
                            return [{ ...stock, action: 'Active' }, ...old];
                        }
                        return old.map((s: any) => s.stock_id === stockId ? { ...s, action: 'Active' } : s);
                    }
                }

                // If the action is to un-bookmark (Inactive) or Delete, remove from the list
                if (request.action === 'Inactive' || request.action === 'Delete') {
                    if (!old || !Array.isArray(old)) return old;
                    return old.filter((s: any) => s.stock_id !== stockId);
                }

                return old;
            });

            // Optimistically update user stocks details (Market view - all countries)
            queryClient.setQueriesData({ queryKey: ['user', 'stocks-details', 'infinite'] }, updateInfiniteData);

            // Snapshot and Optimistically update portfolio summary
            const previousSummary = queryClient.getQueryData(['portfolio', 'summary', portfolioId]);
            if (portfolioId && request.action === 'Delete') {
                queryClient.setQueryData(['portfolio', 'summary', portfolioId], (old: any) => {
                    if (!old) return old;
                    return {
                        ...old,
                        totalHoldings: Math.max(0, (old.totalHoldings || 0) - 1)
                    };
                });
            }

            return { previousPortfolioStocks, previousUserStocks, previousSummary };
        },
        onError: (err, variables, context: any) => {
            // Rollback to the previous state on error
            if (context?.previousPortfolioStocks) {
                queryClient.setQueryData(
                    ['portfolio', 'stocks-details', 'infinite', variables.portfolioId],
                    context.previousPortfolioStocks
                );
            }
            if (context?.previousUserStocks) {
                context.previousUserStocks.forEach(([queryKey, data]: [any, any]) => {
                    queryClient.setQueryData(queryKey, data);
                });
            }
            if (context?.previousSummary && variables.portfolioId) {
                queryClient.setQueryData(['portfolio', 'summary', variables.portfolioId], context.previousSummary);
            }
        },
        onSettled: async (data, error, variables) => {
            // Invalidate and REFORTCE refetch for both portfolio and user stock details
            await queryClient.invalidateQueries({
                queryKey: ['portfolio', 'stocks-details', 'infinite'],
                exact: false
            });
            await queryClient.invalidateQueries({
                queryKey: ['user', 'stocks-details', 'infinite'],
                exact: false
            });
            // Update summary stats to reflect any changes
            queryClient.invalidateQueries({ queryKey: ['portfolio', 'summary'] });
            queryClient.invalidateQueries({ queryKey: ['portfolio', 'market-summary'] });
            // Also invalidate active markets so tabs accurately reflect remaining countries
            queryClient.invalidateQueries({
                queryKey: ['portfolio', 'active-markets'],
            });
            queryClient.invalidateQueries({
                queryKey: ['portfolio', 'holdings-identifiers'],
            });
            queryClient.invalidateQueries({
                queryKey: ['portfolio', 'holdings-soft-deleted'],
            });
        },
    });
};
