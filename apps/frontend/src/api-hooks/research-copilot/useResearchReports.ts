import { ResearchReport } from '@ef-workspace/shared-utility';
import { researchCopilotQueries } from '../../api/research-copilot';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useResearchReports = (promptId: number) => {
    const query = researchCopilotQueries.researchReports(promptId);
    return useApiQuery<ResearchReport[]>(query.queryKey, query.queryFn, false, {
        enabled: !!promptId,
    });
};
