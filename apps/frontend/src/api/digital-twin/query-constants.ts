export const DIGITAL_TWIN_QUERY_KEYS = {
  LATEST_RUN: (ticker: string) => ['digital-twin', 'latest-run', ticker],
  GRAPH_NODES: (ticker: string, nodeType?: string, limit?: number) => [
    'digital-twin',
    'graph-nodes',
    ticker,
    nodeType ?? 'all',
    limit ?? 500,
  ],
  GRAPH_EDGES: (
    ticker: string,
    edgeType?: string,
    relationshipStage?: string,
    currentOnly?: boolean,
    limit?: number
  ) => [
    'digital-twin',
    'graph-edges',
    ticker,
    edgeType ?? 'all',
    relationshipStage ?? 'all',
    currentOnly !== false,
    limit ?? 1000,
  ],
  RELATIONSHIP_GROUPS: (ticker: string, availableOnly?: boolean) => [
    'digital-twin',
    'relationship-groups',
    ticker,
    availableOnly !== false,
  ],
  SUGGESTED_QUESTIONS: (
    ticker: string,
    language?: string,
    limit?: number
  ) => [
    'digital-twin',
    'suggested-questions',
    ticker,
    language ?? 'en',
    limit ?? 100,
  ],
  EVIDENCE_SEARCH: (
    ticker: string,
    query: string,
    language?: string,
    asOfDate?: string,
    limit?: number
  ) => [
    'digital-twin',
    'evidence-search',
    ticker,
    query,
    language ?? 'en',
    asOfDate ?? 'latest',
    limit ?? 20,
  ],
  SESSIONS: (limit?: number, offset?: number) => [
    'digital-twin',
    'sessions',
    limit ?? 50,
    offset ?? 0,
  ],
  SESSION_HISTORY: (id: string) => ['digital-twin', 'session-history', id],
  CAPABILITIES: () => ['digital-twin', 'capabilities'],
};
