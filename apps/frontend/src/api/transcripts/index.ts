import { AxiosInstance } from 'axios';
import { getTranscripts, getSignedAudioUrl, getTranscriptContent } from './transcripts';
import { TRANSCRIPTS_QUERY_KEYS } from './query-constants';

export const transcriptsQueries = {
    transcripts: (ticker: string) => ({
        queryKey: TRANSCRIPTS_QUERY_KEYS.TRANSCRIPTS(ticker),
        queryFn: (apiClient: AxiosInstance) => getTranscripts(apiClient, ticker),
    }),
    audio: (audioPath: string) => ({
        queryKey: TRANSCRIPTS_QUERY_KEYS.AUDIO(audioPath),
        queryFn: (apiClient: AxiosInstance) => getSignedAudioUrl(apiClient, audioPath),
    }),
    content: (ticker: string, quarter: string, year: number, transcriptId?: number) => ({
        queryKey: TRANSCRIPTS_QUERY_KEYS.CONTENT(ticker, quarter, year, transcriptId),
        queryFn: (apiClient: AxiosInstance) => getTranscriptContent(apiClient, ticker, quarter, year, transcriptId),
    }),
};
