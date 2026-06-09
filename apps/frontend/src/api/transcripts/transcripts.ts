import { AxiosInstance } from 'axios';
import { CompanyTranscript, CompanyTranscriptSection, MarketIndexes } from '@ef-workspace/shared-utility';

export const getMarketIndexes = async (apiClient: AxiosInstance) => {
    const { data } = await apiClient.get<MarketIndexes[]>(
        '/transcripts/market-indexes'
    );
    return data;
};

export const getTranscripts = async (
    apiClient: AxiosInstance,
    ticker: string,
    stockId?: number
) => {
    const { data } = await apiClient.get<CompanyTranscript[]>(
        `/transcripts/${ticker}`,
        {
            params: { stockId },
        }
    );
    return data;
};

export const getSignedAudioUrl = async (
    apiClient: AxiosInstance,
    audioPath: string
) => {
    const { data } = await apiClient.get<{ audio_url: string }>(
        `/transcripts/audio`,
        {
            params: { path: audioPath },
        }
    );
    return data;
};

export const getSignedDocumentUrl = async (
    apiClient: AxiosInstance,
    documentPath: string
) => {
    const { data } = await apiClient.get<{ pdf_url: string }>(
        `/transcripts/document`,
        {
            params: { path: documentPath },
        }
    );
    return data;
};

export const getDocumentExists = async (
    apiClient: AxiosInstance,
    documentPath: string
) => {
    const { data } = await apiClient.get<{ exists: boolean }>(
        `/transcripts/document-exists`,
        {
            params: { path: documentPath },
        }
    );
    return data;
};

export const getTranscriptContent = async (
    apiClient: AxiosInstance,
    ticker: string,
    quarter: string,
    year: number,
    transcriptId?: number,
    stockId?: number
) => {
    const { data } = await apiClient.get<CompanyTranscriptSection[]>(
        `/transcripts/content`,
        {
            params: { ticker, quarter, year, transcriptId, stockId },
        }
    );
    return data;
};
