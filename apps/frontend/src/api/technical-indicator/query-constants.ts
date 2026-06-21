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
};
