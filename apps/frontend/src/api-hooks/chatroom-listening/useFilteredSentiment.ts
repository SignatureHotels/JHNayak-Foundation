
import { keepPreviousData } from '@tanstack/react-query';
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
    includeMessages: boolean = true, // Default true
    includeKeywordSamples: boolean = true // Default true
) => {
    return useApiQuery<FilteredSentimentResponse>(
        ['filtered-sentiment', stockId, dates.sort().join(','), JSON.stringify(filters), includeMessages, includeKeywordSamples],
        (apiClient) =>
            getFilteredSentiment(apiClient, stockId, dates, filters, includeMessages, includeKeywordSamples),
        false,
        {
            enabled: !!stockId && dates.length > 0,
            staleTime: 5 * 60 * 1000, // Cache for 5 minutes
            placeholderData: keepPreviousData,
        }
    );
};

