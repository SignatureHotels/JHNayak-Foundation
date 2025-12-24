export const TRANSCRIPTS_QUERY_KEYS = {
    TRANSCRIPTS: (ticker: string) => ['transcripts', ticker] as const,
    AUDIO: (ticker: string, quarter: string) => ['transcripts', 'audio', ticker, quarter] as const,
    CONTENT: (ticker: string, quarter: string, year: number, transcriptId?: number) => ['transcripts', 'content', ticker, quarter, year, transcriptId] as const,
};
