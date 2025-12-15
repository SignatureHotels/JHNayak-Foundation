import { UserPrompt } from '@ef-workspace/shared-utility';
import { researchCopilotQueries } from '../../api/research-copilot';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useUserPrompts = (stockId: number) => {
    const query = researchCopilotQueries.userPrompts(stockId);
    return useApiQuery<UserPrompt[]>(query.queryKey, query.queryFn, false, {
        enabled: !!stockId,
    });
};
