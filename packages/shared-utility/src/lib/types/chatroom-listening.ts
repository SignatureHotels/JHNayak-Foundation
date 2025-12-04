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

