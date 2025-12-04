export const CHATROOM_LISTENING_QUERY_KEYS = {
  STOCKS_CHATROOM_FILTERS: () => ['chatroom-listening', 'filters'],
  STOCKS_SENTIMENT_ANALYSIS: (stockId: number) => [
    'chatroom-listening',
    'sentiment-analysis',
    stockId,
  ],
  STOCKS_PRICE_DATA_HISTORY: (stockId: number) => [
    'chatroom-listening',
    'price-data-history',
    stockId,
  ],
  STOCKS_WORD_CLOUD_METRICS: (stockId: number) => [
    'chatroom-listening',
    'word-cloud-metrics',
    stockId,
  ],
  CHATROOM_STOCKS_ALERTS: (stockId: number) => [
    'chatroom-listening',
    'stocks-alerts',
    stockId,
  ],
  CHATROOM_AI_CHAT_INTERACTIONS: (stockId: number) => [
    'chatroom-listening',
    'ai-chat-interactions',
    stockId,
  ],
  CHATROOM_STOCKS_NEWS_CHAT: (stockId: number) => [
    'chatroom-listening',
    'stocks-news-chat',
    stockId,
  ],
};

