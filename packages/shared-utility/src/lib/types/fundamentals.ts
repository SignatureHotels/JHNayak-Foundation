import { FromSchema } from 'json-schema-to-ts';

export const StocksFundamentalsValuationSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    ticker: {
      type: 'string',
    },
    stock_id: {
      type: 'integer',
    },
    metric_category: {
      type: 'string',
    },
    metric_type: {
      type: 'string',
    },
    metric_value: {
      type: 'number',
    },
  },
} as const;

export type StocksFundamentalsValuation = FromSchema<
  typeof StocksFundamentalsValuationSchema
>;

export const StocksFundamentalsCashflowSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    ticker: {
      type: 'string',
    },
    stock_id: {
      type: 'integer',
    },
    metric_category: {
      type: 'string',
    },
    metric_type: {
      type: 'string',
    },
    metric_value: {
      type: 'number',
    },
  },
} as const;

export type StocksFundamentalsCashflow = FromSchema<
  typeof StocksFundamentalsCashflowSchema
>;

export const StocksFundamentalsMarginGrowthSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    ticker: {
      type: 'string',
    },
    stock_id: {
      type: 'integer',
    },
    metric_category: {
      type: 'string',
    },
    metric_type: {
      type: 'string',
    },
    metric_value: {
      type: 'number',
    },
  },
} as const;

export type StocksFundamentalsMarginGrowth = FromSchema<
  typeof StocksFundamentalsMarginGrowthSchema
>;

export const StocksFundamentalsBalanceSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    ticker: {
      type: 'string',
    },
    stock_id: {
      type: 'integer',
    },
    metric_category: {
      type: 'string',
    },
    metric_type: {
      type: 'string',
    },
    metric_value: {
      type: 'number',
    },
  },
} as const;

export type StocksFundamentalsBalance = FromSchema<
  typeof StocksFundamentalsBalanceSchema
>;

export const StocksPriceTrendAnalysisSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    ticker: {
      type: 'string',
    },
    stock_id: {
      type: 'integer',
    },
    metric_category: {
      type: 'string',
    },
    metric_type: {
      type: 'string',
    },
    price: {
      type: 'number',
    },
    period_type: {
      type: 'string',
    },
    period_label: {
      type: 'string',
    },
    captured_date: {
      type: 'string',
    },
  },
} as const;

export type StocksPriceTrendAnalysis = FromSchema<
  typeof StocksPriceTrendAnalysisSchema
>;

export const StocksValuationTrendAnalysisSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    ticker: {
      type: 'string',
    },
    stock_id: {
      type: 'integer',
    },
    metric_category: {
      type: 'string',
    },
    metric_type: {
      type: 'string',
    },
    valuation: {
      type: 'number',
    },
    period_type: {
      type: 'string',
    },
    period_label: {
      type: 'string',
    },
    captured_date: {
      type: 'string',
    },
  },
} as const;

export type StocksValuationTrendAnalysis = FromSchema<
  typeof StocksValuationTrendAnalysisSchema
>;

export const StocksRevenueTrendAnalysisSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    ticker: {
      type: 'string',
    },
    stock_id: {
      type: 'integer',
    },
    metric_category: {
      type: 'string',
    },
    metric_type: {
      type: 'string',
    },
    revenue: {
      type: 'number',
    },
    period_type: {
      type: 'string',
    },
    period_label: {
      type: 'string',
    },
    captured_date: {
      type: 'string',
    },
  },
} as const;

export type StocksRevenueTrendAnalysis = FromSchema<
  typeof StocksRevenueTrendAnalysisSchema
>;

