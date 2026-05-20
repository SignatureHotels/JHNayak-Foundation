export const TRANSCRIPTS_QUERY_KEYS = {
    TRANSCRIPTS: (ticker: string, stockId?: number) => ['transcripts', ticker, stockId] as const,
    AUDIO: (audioPath: string) => ['transcripts', 'audio', audioPath] as const,
    DOCUMENT: (documentPath: string) => ['transcripts', 'document', documentPath] as const,
    DOCUMENT_EXISTS: (documentPath: string) =>
        ['transcripts', 'document-exists', documentPath] as const,
    CONTENT: (ticker: string, quarter: string, year: number, transcriptId?: number, stockId?: number) => ['transcripts', 'content', ticker, quarter, year, transcriptId, stockId] as const,
    MARKET_INDEXES: () => ['transcripts', 'market-indexes'] as const,
};
