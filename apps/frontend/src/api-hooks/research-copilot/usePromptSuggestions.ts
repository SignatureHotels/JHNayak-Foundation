import { PromptSuggestion } from '@ef-workspace/shared-utility';
import { researchCopilotQueries } from '../../api/research-copilot';
import { useApiQuery } from '../../hooks/useApiQuery';

export const usePromptSuggestions = (stockId: number) => {
    const query = researchCopilotQueries.promptSuggestions(stockId);
    return useApiQuery<PromptSuggestion[]>(
        query.queryKey,
        query.queryFn,
        false,
        {
            enabled: !!stockId,
        }
    );
};
