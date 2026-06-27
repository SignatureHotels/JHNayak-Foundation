export const TECHNICAL_INDICATOR_QUERY_KEYS = {
  SENTIMENT_DAILY: (stockId: number, days?: number) => [
    'technical-indicator',
    'sentiment-daily',
    stockId,
    days ?? 30,
  ],
  ANALYSIS: (stockId: number) => [
    'technical-indicator',
    'analysis',
    stockId,
  ],
  ENHANCED_COMPOSITE_SIGNALS: (
    stockId: number,
    timeframe?: string,
    limit?: number
  ) => [
      'technical-indicator',
      'enhanced-composite-signals',
      stockId,
      timeframe ?? '1D',
      limit ?? 10,
    ],
  AI_TECHNICAL_OUTLOOK: (stockId: number, timeframe?: string) => [
    'technical-indicator',
    'ai-technical-outlook',
    stockId,
    timeframe ?? '1D',
  ],
  NEWS_SUMMARY: (stockId: number) => [
    'technical-indicator',
    'news-summary',
    stockId,
  ],
  EVENTS: (stockId: number, limit?: number) => [
    'technical-indicator',
    'events',
    stockId,
    limit ?? 1,
  ],
  ALPHA_SCORE: (stockId: number) => [
    'technical-indicator',
    'alpha-score',
    stockId,
  ],
  SENTIMENT_SCORE: (stockId: number, days?: number) => [
    'technical-indicator',
    'sentiment-score',
    stockId,
    days ?? 30,
  ],
  NEWS_SCORE: (stockId: number, days?: number) => [
    'technical-indicator',
    'news-score',
    stockId,
    days ?? 30,
  ],
  EVENTS_SCORE: (stockId: number, days?: number) => [
    'technical-indicator',
    'events-score',
    stockId,
    days ?? 30,
  ],
};
