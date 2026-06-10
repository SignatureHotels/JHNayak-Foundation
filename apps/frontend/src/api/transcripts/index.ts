import { AxiosInstance } from 'axios';
import { getTranscripts, getSignedAudioUrl, getSignedDocumentUrl, getDocumentExists, getTranscriptContent, getMarketIndexes } from './transcripts';
import { TRANSCRIPTS_QUERY_KEYS } from './query-constants';

export const transcriptsQueries = {
    getMarketIndexes: () => ({
        queryKey: TRANSCRIPTS_QUERY_KEYS.MARKET_INDEXES(),
        queryFn: (apiClient: AxiosInstance) => getMarketIndexes(apiClient),
    }),
    transcripts: (ticker: string, stockId?: number) => ({
        queryKey: TRANSCRIPTS_QUERY_KEYS.TRANSCRIPTS(ticker, stockId),
        queryFn: (apiClient: AxiosInstance) => getTranscripts(apiClient, ticker, stockId),
    }),
    audio: (audioPath: string) => ({
        queryKey: TRANSCRIPTS_QUERY_KEYS.AUDIO(audioPath),
        queryFn: (apiClient: AxiosInstance) => getSignedAudioUrl(apiClient, audioPath),
    }),
    document: (documentPath: string) => ({
        queryKey: TRANSCRIPTS_QUERY_KEYS.DOCUMENT(documentPath),
        queryFn: (apiClient: AxiosInstance) => getSignedDocumentUrl(apiClient, documentPath),
    }),
    documentExists: (documentPath: string) => ({
        queryKey: TRANSCRIPTS_QUERY_KEYS.DOCUMENT_EXISTS(documentPath),
        queryFn: (apiClient: AxiosInstance) => getDocumentExists(apiClient, documentPath),
    }),
    content: (ticker: string, quarter: string, year: number, transcriptId?: number, stockId?: number) => ({
        queryKey: TRANSCRIPTS_QUERY_KEYS.CONTENT(ticker, quarter, year, transcriptId, stockId),
        queryFn: (apiClient: AxiosInstance) => getTranscriptContent(apiClient, ticker, quarter, year, transcriptId, stockId),
    }),
};
