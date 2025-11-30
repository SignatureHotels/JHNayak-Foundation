import { FromSchema } from 'json-schema-to-ts';

export const PortfolioSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {},
} as const;

export type Portfolio = FromSchema<typeof PortfolioSchema>;

export const PortfolioSectorWiseStocksAllocationSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    portfolio_id: {
      type: 'integer',
    },
    sector: {
      type: 'string',
    },
    allocation_value_local_curr: {
      type: 'number',
    },
    allocation_value_usd: {
      type: 'number',
    },
    allocation_pct: {
      type: 'number',
    },
  },
} as const;

export type PortfolioSectorWiseStocksAllocation = FromSchema<
  typeof PortfolioSectorWiseStocksAllocationSchema
>;

export const PortfolioStocksMarketNewsSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    portfolio_id: {
      type: 'integer',
    },
    news_id: {
      type: 'integer',
    },
    stock_id: {
      type: 'integer',
    },
    stock_symbol: {
      type: 'string',
    },
    headline: {
      type: 'string',
    },
    description: {
      type: 'string',
    },
    source: {
      type: 'string',
    },
    published_date: {
      type: 'string',
    },
    url: {
      type: 'string',
    },
    stock_company: {
      type: 'string',
    },
    sentiment_score: {
      type: 'number',
    },
    sentiment_label: {
      type: 'string',
    },
    created_at: {
      type: 'string',
    },
  },
} as const;

export type PortfolioStocksMarketNews = FromSchema<
  typeof PortfolioStocksMarketNewsSchema
>;
