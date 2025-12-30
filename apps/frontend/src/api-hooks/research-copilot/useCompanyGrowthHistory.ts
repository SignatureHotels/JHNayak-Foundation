import { CompanyGrowthHistory } from '@ef-workspace/shared-utility';
import { researchCopilotQueries } from '../../api/research-copilot';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useCompanyGrowthHistory = (stockId: number, enabled = true) => {
    const query = researchCopilotQueries.growthHistory(stockId);
    return useApiQuery<CompanyGrowthHistory[]>(
        query.queryKey,
        query.queryFn,
        false,
        {
            enabled: !!stockId && enabled,
        }
    );
};
