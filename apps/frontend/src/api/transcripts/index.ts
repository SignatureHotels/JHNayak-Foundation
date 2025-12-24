import { AxiosInstance } from 'axios';
import { getTranscripts, getSignedAudioUrl, getTranscriptContent } from './transcripts';
import { TRANSCRIPTS_QUERY_KEYS } from './query-constants';

export const transcriptsQueries = {
    transcripts: (ticker: string) => ({
        queryKey: TRANSCRIPTS_QUERY_KEYS.TRANSCRIPTS(ticker),
        queryFn: (apiClient: AxiosInstance) => getTranscripts(apiClient, ticker),
    }),
    audio: (ticker: string, quarter: string) => ({
        queryKey: TRANSCRIPTS_QUERY_KEYS.AUDIO(ticker, quarter),
        queryFn: (apiClient: AxiosInstance) => getSignedAudioUrl(apiClient, ticker, quarter),
    }),
    content: (ticker: string, quarter: string, year: number, transcriptId?: number) => ({
        queryKey: TRANSCRIPTS_QUERY_KEYS.CONTENT(ticker, quarter, year, transcriptId),
        queryFn: (apiClient: AxiosInstance) => getTranscriptContent(apiClient, ticker, quarter, year, transcriptId),
    }),
};
