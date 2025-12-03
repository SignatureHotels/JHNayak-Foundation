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
};

