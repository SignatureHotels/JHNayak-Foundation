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

