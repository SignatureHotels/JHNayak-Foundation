import { CompanyExecutiveSummary } from '@ef-workspace/shared-utility';
import { researchCopilotQueries } from '../../api/research-copilot';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useCompanyExecutiveSummary = (stockId: number) => {
    const query = researchCopilotQueries.executiveSummary(stockId);
    return useApiQuery<CompanyExecutiveSummary[]>(
        query.queryKey,
        query.queryFn,
        false,
        {
            enabled: !!stockId,
        }
    );
};
