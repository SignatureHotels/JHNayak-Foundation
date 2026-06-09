import { CompanyTranscript, CompanyTranscriptSection } from '@ef-workspace/shared-utility';
import { transcriptsQueries } from '../../api/transcripts';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useTranscripts = (ticker: string, enabled = true, stockId?: number) => {
    const query = transcriptsQueries.transcripts(ticker, stockId);
    return useApiQuery<CompanyTranscript[]>(
        query.queryKey,
        query.queryFn,
        true, // always enabled unless manually disabled
        {
            enabled: (!!ticker || !!stockId) && enabled,
        }
    );
};

export const useTranscriptContent = (ticker: string, quarter: string, year: number, enabled = true, transcriptId?: number, stockId?: number) => {
    const query = transcriptsQueries.content(ticker, quarter, year, transcriptId, stockId);
    return useApiQuery<CompanyTranscriptSection[]>(
        query.queryKey,
        query.queryFn,
        true,
        {
            enabled: (!!ticker || !!stockId) && !!quarter && !!year && enabled,
        }
    );
};

export const useTranscriptAudio = (
    audioPath: string,
    enabled = false
) => {
    const query = transcriptsQueries.audio(audioPath);
    return useApiQuery<{ audio_url: string }>(
        query.queryKey,
        query.queryFn,
        true, // always enabled globally (cache)
        {
            enabled: !!audioPath && enabled,
            staleTime: 1000 * 60 * 5, // 5 minutes
        }
    );
};

export const useDocumentExists = (
    documentPath: string,
    enabled = false
) => {
    const query = transcriptsQueries.documentExists(documentPath);
    return useApiQuery<{ exists: boolean }>(
        query.queryKey,
        query.queryFn,
        true,
        {
            enabled: !!documentPath && enabled,
            staleTime: 1000 * 60 * 5,
            retry: false,
        }
    );
};

export const useTranscriptDocument = (
    documentPath: string,
    enabled = false
) => {
    const query = transcriptsQueries.document(documentPath);
    return useApiQuery<{ pdf_url: string }>(
        query.queryKey,
        query.queryFn,
        true,
        {
            enabled: !!documentPath && enabled,
            staleTime: 1000 * 60 * 5,
        }
    );
};
