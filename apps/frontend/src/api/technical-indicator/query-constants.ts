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
};
