export const CHATROOM_LISTENING_QUERY_KEYS = {
  STOCKS_CHATROOM_FILTERS: () => ['chatroom-listening', 'filters'],
  STOCKS_SENTIMENT_ANALYSIS: (
    stockId: number,
    filters?: {
      startDate?: string;
      endDate?: string;
      sentimentLabel?: string;
    }
  ) => [
      'chatroom-listening',
      'sentiment-analysis',
      stockId,
      filters,
    ],
  STOCKS_PRICE_DATA_HISTORY: (
    stockId: number,
    filters?: { startDate?: string; endDate?: string }
  ) => [
      'chatroom-listening',
      'price-data-history',
      stockId,
      filters,
    ],
  STOCKS_WORD_CLOUD_METRICS: (stockId: number) => [
    'chatroom-listening',
    'word-cloud-metrics',
    stockId,
  ],
  CHATROOM_STOCKS_ALERTS: (stockId: number, limit?: number, offset?: number, filters?: any) => [
    'chatroom-listening',
    'stocks-alerts',
    stockId,
    limit,
    offset,
    filters,
  ],
  CHATROOM_AI_CHAT_INTERACTIONS: (stockId: number) => [
    'chatroom-listening',
    'ai-chat-interactions',
    stockId,
  ],
  CHATROOM_STOCKS_NEWS_CHAT: (stockId: number, limit?: number, offset?: number) => [
    'chatroom-listening',
    'stocks-news-chat',
    stockId,
    limit,
    offset,
  ],
  CHATROOM_STOCKS_CHAT_SENTIMENTS: (
    stockId: number,
    filters?: { startDate?: string; endDate?: string }
  ) => [
      'chatroom-listening',
      'chat-sentiments',
      stockId,
      filters,
    ],
  STOCKS_SENTIMENT_LATEST: (stockId: number) => [
    'chatroom-listening',
    'sentiment-latest',
    stockId,
  ],
};
