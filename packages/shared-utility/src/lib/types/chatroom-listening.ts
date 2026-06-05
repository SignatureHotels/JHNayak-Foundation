import { FromSchema } from 'json-schema-to-ts';

export const StocksChatroomFiltersSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    filter_id: {
      type: 'integer',
    },
    filter_type: {
      type: 'string',
    },
    filter_value: {
      type: 'string',
    },
  },
} as const;

export type StocksChatroomFilters = FromSchema<
  typeof StocksChatroomFiltersSchema
>;

export const StocksSentimentAnalysisSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    analysis_id: {
      type: 'integer',
    },
    stock_id: {
      type: 'integer',
    },
    sentiment_score: {
      type: 'number',
    },
    sentiment_label: {
      type: 'string',
    },
    analysis_description: {
      type: 'string',
    },
    analyzed_by: {
      type: 'string',
    },
    analyzed_at: {
      type: 'string',
    },
  },
} as const;

export type StocksSentimentAnalysis = FromSchema<
  typeof StocksSentimentAnalysisSchema
>;

export const StocksPriceDataHistorySchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    market_data_id: {
      type: 'integer',
    },
    stock_id: {
      type: 'integer',
    },
    local_currency: {
      type: 'string',
    },
    price_local_curr: {
      type: 'number',
      nullable: true,
    },
    price_usd: {
      type: 'number',
      nullable: true,
    },
    opening_price_local_curr: {
      type: 'number',
      nullable: true,
    },
    opening_price_usd: {
      type: 'number',
      nullable: true,
    },
    closing_price_local_curr: {
      type: 'number',
      nullable: true,
    },
    closing_price_usd: {
      type: 'number',
      nullable: true,
    },
    day_price_change_local_curr: {
      type: 'number',
      nullable: true,
    },
    day_price_change_usd: {
      type: 'number',
      nullable: true,
    },
    day_price_change_pct: {
      type: 'number',
      nullable: true,
    },
    yfinance_closing_price: {
      type: ['number', 'null'],
      multipleOf: 0.0001,
    },
    yfinance_close_price_change_pct: {
      type: ['number', 'null'],
      multipleOf: 0.00001,
    },
    yfinance_close_price_change: {
      type: ['number', 'null'],
      multipleOf: 0.0001,
    },
    volume: {
      type: 'number',
      nullable: true,
    },
    volume_30d: {
      type: 'number',
      nullable: true,
    },
    market_cap_local_curr: {
      type: 'number',
      nullable: true,
    },
    market_cap_usd: {
      type: 'number',
      nullable: true,
    },
    captured_at: {
      type: 'string',
    },
    price_date: {
      type: 'string',
    },
  },

} as const;

export type StocksPriceDataHistory = FromSchema<
  typeof StocksPriceDataHistorySchema
>;

export const StocksWordCloudMetricsSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    word_id: {
      type: 'integer',
    },
    stock_id: {
      type: 'integer',
    },
    keyword: {
      type: 'string',
    },
    positive_reaction_percent: {
      type: 'number',
      nullable: true,
    },
    negative_reaction_percent: {
      type: 'number',
      nullable: true,
    },
    recorded_at: {
      type: 'string',
    },
  },
} as const;

export type StocksWordCloudMetrics = FromSchema<
  typeof StocksWordCloudMetricsSchema
>;

export const ChatroomStocksAlertsSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    alert_id: {
      type: 'integer',
    },
    stock_id: {
      type: 'integer',
    },
    stock_symbol: {
      type: 'string',
    },
    alert_type: {
      type: 'string',
    },
    description: {
      type: 'string',
    },
    source: {
      type: 'string',
    },
    alert_date: {
      type: 'string',
    },
    severity: {
      type: 'string',
    },
    url: {
      type: 'string',
    },
    status: {
      type: 'string',
    },
    created_at: {
      type: 'string',
    },
  },
} as const;

export type ChatroomStocksAlerts = FromSchema<
  typeof ChatroomStocksAlertsSchema
>;

export const ChatroomAiChatInteractionsSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    chat_id: {
      type: 'integer',
    },
    stock_id: {
      type: 'integer',
    },
    sender_type: {
      type: 'string',
      nullable: true,
    },
    user_id: {
      type: 'string',
      nullable: true,
    },
    message_text: {
      type: 'string',
    },
    message_time: {
      type: 'string',
    },
    context_topic: {
      type: 'string',
      nullable: true,
    },
    metadata: {
      type: 'object',
      nullable: true,
    },
    session_id: {
      type: 'string',
      nullable: true,
    },
    conversation: {
      type: 'object',
      nullable: true,
    },
  },
} as const;

export type ChatroomAiChatInteractions = FromSchema<
  typeof ChatroomAiChatInteractionsSchema
>;

export const ChatroomStocksNewsChatSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    message_id: {
      type: 'integer',
    },
    stock_id: {
      type: 'integer',
    },
    username: {
      type: 'string',
      nullable: true,
    },
    message_text: {
      type: 'string',
    },
    source: {
      type: 'string',
      nullable: true,
    },
    message_time: {
      type: 'string',
    },
    likes_count: {
      type: 'integer',
      nullable: true,
    },
    dislikes_count: {
      type: 'integer',
      nullable: true,
    },
  },
} as const;

export type ChatroomStocksNewsChat = FromSchema<
  typeof ChatroomStocksNewsChatSchema
>;

export const ChatroomStocksChatSentimentsSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    message_id: { type: 'integer' },
    stock_id: { type: 'integer' },
    analysis_id: { type: 'integer' },
    source_name: { type: 'string' },
    source_url: { type: 'string' },
    source_message_id: { type: 'integer' },
    message_author: { type: 'string' },
    message_text: { type: 'object' }, // JSONB from database with lang, content, text_en fields
    llm_sentiment_score: { type: 'number', nullable: true },
    llm_sentiment_label: { type: 'string', nullable: true },
    sentiment_description: { type: 'string', nullable: true },
    keywords: { type: 'object' }, // JSONB from database
    is_bullish: { type: 'boolean', nullable: true },
    is_bearish: { type: 'boolean', nullable: true },
    is_sarcasm: { type: 'boolean', nullable: true },
    confidence_score: { type: 'number', nullable: true },
    llm_explanation: { type: 'string', nullable: true },
    count_likes: { type: 'integer', nullable: true },
    count_dislikes: { type: 'integer', nullable: true },
    count_shares: { type: 'integer', nullable: true },
    count_replies: { type: 'integer', nullable: true },
    analyzed_at: { type: 'string' },
    platform: { type: 'string', nullable: true },
    country: { type: 'string', nullable: true },
  },
} as const;

export type ChatroomStocksChatSentiments = FromSchema<
  typeof ChatroomStocksChatSentimentsSchema
>;

export const StocksSentimentLatestSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    analysis_id: { type: 'integer' },
    stock_id: { type: 'integer' },
    sentiment_score: { type: 'number' },
    sentiment_label: { type: 'string' },
    analysis_description: { type: 'string' },
    analyzed_by: { type: 'string' },
    analyzed_at: { type: 'string' },
    total_messages: { type: 'integer' },
    positive_count: { type: 'integer' },
    neutral_count: { type: 'integer' },
    negative_count: { type: 'integer' },
    flags: { type: 'object' },
    sentiment_reasons: { type: 'object' },
  },
} as const;

export type StocksSentimentLatest = FromSchema<
  typeof StocksSentimentLatestSchema
>;
