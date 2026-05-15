
import { FilteredSentimentResponse, getFilteredSentiment } from '../../api/chatroom-listening/chatroom-listening';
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
    includeMessages = true, // Default true
    includeKeywordSamples = true, // Default true
    enabled = true
) => {
    return useApiQuery<FilteredSentimentResponse>(
        ['filtered-sentiment', stockId, dates.sort().join(','), JSON.stringify(filters), includeMessages, includeKeywordSamples],
        (apiClient) =>
            getFilteredSentiment(apiClient, stockId, dates, filters, includeMessages, includeKeywordSamples),
        false,
        {
            enabled: !!stockId && dates.length > 0 && enabled,
        }
    );
};

