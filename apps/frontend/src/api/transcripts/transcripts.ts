import { AxiosInstance } from 'axios';
import { CompanyTranscript, CompanyTranscriptSection } from '@ef-workspace/shared-utility';

export const getTranscripts = async (
    apiClient: AxiosInstance,
    ticker: string
) => {
    const { data } = await apiClient.get<CompanyTranscript[]>(
        `/api/transcripts/${ticker}`
    );
    return data;
};

export const getSignedAudioUrl = async (
    apiClient: AxiosInstance,
    audioPath: string
) => {
    const { data } = await apiClient.get<{ audio_url: string }>(
        `/api/transcripts/audio`,
        {
            params: { path: audioPath },
        }
    );
    return data;
};

export const getTranscriptContent = async (
    apiClient: AxiosInstance,
    ticker: string,
    quarter: string,
    year: number,
    transcriptId?: number // Optional
) => {
    const { data } = await apiClient.get<CompanyTranscriptSection[]>(
        `/api/transcripts/content`,
        {
            params: { ticker, quarter, year, transcriptId },
        }
    );
    return data;
};
