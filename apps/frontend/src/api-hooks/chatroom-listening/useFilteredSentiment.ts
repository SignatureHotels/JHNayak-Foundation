import { useApiClient } from '../../providers/ApiClientProvider';
import { getFilteredSentiment } from '../../api/chatroom-listening/chatroom-listening';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useFilteredSentiment = (
    stockId: number,
    dates: string[],
    filters?: {
        source_names?: string[];
        influencers?: string[];
        platforms?: string[];
        countries?: string[];
        main_source_urls?: string[];
    },
    includeMessages: boolean = true // Default true
) => {
    return useApiQuery(
        ['filtered-sentiment', stockId, dates.sort().join(','), JSON.stringify(filters), includeMessages],
        (apiClient) =>
            getFilteredSentiment(apiClient, stockId, dates, filters, includeMessages),
        false,
        {
            enabled: !!stockId && dates.length > 0,
            staleTime: 5 * 60 * 1000, // Cache for 5 minutes
        }
    );
};

