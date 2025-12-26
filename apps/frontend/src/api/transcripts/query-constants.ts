export const TRANSCRIPTS_QUERY_KEYS = {
    TRANSCRIPTS: (ticker: string) => ['transcripts', ticker] as const,
    AUDIO: (audioPath: string) => ['transcripts', 'audio', audioPath] as const,
    CONTENT: (ticker: string, quarter: string, year: number, transcriptId?: number) => ['transcripts', 'content', ticker, quarter, year, transcriptId] as const,
};
