import { PortfolioStockFlag } from '@ef-workspace/shared-utility';
import { portfolioQueries } from '../../api/portfolio';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useStockFlags = (stockId: number) => {
    const query = portfolioQueries.stockFlags(stockId);
    return useApiQuery<PortfolioStockFlag[]>(
        query.queryKey,
        query.queryFn,
        false,
        {
            enabled: !!stockId,
        }
    );
};
