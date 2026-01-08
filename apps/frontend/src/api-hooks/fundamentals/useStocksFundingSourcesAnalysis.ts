import { StocksFundingSourcesAnalysis } from '@ef-workspace/shared-utility';
import { fundamentalsQueries } from '../../api/fundamentals';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useStocksFundingSourcesAnalysis = (
    stockId: number,
    enabled = true
) => {
    const query = fundamentalsQueries.fundingSourcesAnalysis(stockId);
    return useApiQuery<StocksFundingSourcesAnalysis[]>(
        query.queryKey,
        query.queryFn,
        false,
        {
            enabled: !!stockId && enabled,
        }
    );
};
