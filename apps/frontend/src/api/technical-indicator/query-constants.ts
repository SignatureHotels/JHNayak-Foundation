export const TECHNICAL_INDICATOR_QUERY_KEYS = {
  INDICATOR_V2: (stockId: number, days?: number) => [
    'technical-indicator',
    'indicator-v2',
    stockId,
    days ?? 30,
  ],
  ANALYSIS: (stockId: number, days?: number, metric?: string) => [
    'technical-indicator',
    'analysis',
    stockId,
    days ?? 'latest',
    metric ?? 'all',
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
  FUNDAMENTAL_GRADES: (stockId: number, days?: number) => [
    'technical-indicator',
    'fundamental-grades',
    stockId,
    days ?? 30,
  ],
};
