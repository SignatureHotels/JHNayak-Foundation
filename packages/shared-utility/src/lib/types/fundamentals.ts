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

export const StocksSharesOutstandingTrendAnalysisSchema = {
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
    shares_outstanding: {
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

export type StocksSharesOutstandingTrendAnalysis = FromSchema<
  typeof StocksSharesOutstandingTrendAnalysisSchema
>;

export const StocksRatiosTrendAnalysisSchema = {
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

export type StocksRatiosTrendAnalysis = FromSchema<
  typeof StocksRatiosTrendAnalysisSchema
>;

export const StocksDividendTrendAnalysisSchema = {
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
    dividend_value: {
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

export type StocksDividendTrendAnalysis = FromSchema<
  typeof StocksDividendTrendAnalysisSchema
>;

export const StocksEarningsOutlookSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    id: {
      type: 'integer',
    },
    stock_id: {
      type: 'integer',
    },
    ticker: {
      type: 'string',
    },
    period: {
      type: 'string',
    },
    num_estimates: {
      type: 'integer',
    },
    avg_estimate: {
      type: 'number',
    },
    low_estimate: {
      type: 'number',
    },
    high_estimate: {
      type: 'number',
    },
    metric_type: {
      type: 'string',
    },
    recorded_at: {
      type: 'string',
    },
  },
} as const;

export type StocksEarningsOutlook = FromSchema<
  typeof StocksEarningsOutlookSchema
>;

export const CompanyInsiderTradingSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    id: {
      type: 'integer',
    },
    stock_id: {
      type: 'integer',
    },
    stock_symbol: {
      type: 'string',
    },
    insider_name: {
      type: 'string',
    },
    trade_date: {
      type: 'string',
    },
    trade_type: {
      type: 'string',
    },
    price: {
      type: 'number',
    },
    quantity: {
      type: 'integer',
    },
    value: {
      type: 'number',
    },
    recorded_at: {
      type: 'string',
    },
  },
} as const;

export type CompanyInsiderTrading = FromSchema<
  typeof CompanyInsiderTradingSchema
>;

export const CompanyProfileSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    stock_id: {
      type: 'integer',
    },
    stock_symbol: {
      type: 'string',
    },
    country: {
      type: 'string',
    },
    ceo: {
      type: 'string',
    },
    website: {
      type: 'string',
    },
    sector: {
      type: 'string',
    },
    industry: {
      type: 'string',
    },
    full_time_employees: {
      type: 'integer',
    },
    data_points: {
      type: 'integer',
    },
    financial_score: {
      type: 'integer',
    },
    beta: {
      type: 'number',
    },
    description: {
      type: 'string',
    },
    recorded_at: {
      type: 'string',
    },
  },
} as const;

export type CompanyProfile = FromSchema<typeof CompanyProfileSchema>;

export const StocksFundamentalsAiAnalysisSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    analysis_id: {
      type: 'integer',
    },
    stock_id: {
      type: 'integer',
    },
    analysis_type: {
      type: 'string',
    },
    analysis_text: {
      type: 'string',
    },
    generated_by: {
      type: 'string',
    },
    generated_at: {
      type: 'string',
    },
  },
} as const;

export type StocksFundamentalsAiAnalysis = FromSchema<
  typeof StocksFundamentalsAiAnalysisSchema
>;

export const StocksPriceToEarningTrendAnalysisSchema = {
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

export type StocksPriceToEarningTrendAnalysis = FromSchema<
  typeof StocksPriceToEarningTrendAnalysisSchema
>;

export const StocksRevenueBySegmentTrendAnalysisSchema = {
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
    revenue_segment: {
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

export type StocksRevenueBySegmentTrendAnalysis = FromSchema<
  typeof StocksRevenueBySegmentTrendAnalysisSchema
>;

export type StocksPriceToEarningMetricType =
  | 'Price to Earning'
  | 'Free Cash Flow Yield'
  | 'Price to Sales';

export type StocksFreeCashFlowMetricType =
  | 'Free Cash Flow'
  | 'FCF Per Share'
  | 'FCF & SBC'
  | 'SBC Adj. FCF'
  | 'SBC Adj. FCF Per Share';

export const StocksFreeCashFlowTrendAnalysisSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    ticker: {
      type: 'string',
    },
    stock_id: {
      type: 'integer',
    },
    metric_type: {
      type: 'string',
    },
    free_cash_flow: {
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

export type StocksFreeCashFlowTrendAnalysis = FromSchema<
  typeof StocksFreeCashFlowTrendAnalysisSchema
>;

export const StocksEbitdaTrendAnalysisSchema = {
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
    ebitda: {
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

export type StocksEbitdaTrendAnalysis = FromSchema<
  typeof StocksEbitdaTrendAnalysisSchema
>;

export const StocksNetIncomeTrendAnalysisSchema = {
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
    net_income: {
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

export type StocksNetIncomeTrendAnalysis = FromSchema<
  typeof StocksNetIncomeTrendAnalysisSchema
>;

export const StocksEpsTrendAnalysisSchema = {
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
    eps: {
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

export type StocksEpsTrendAnalysis = FromSchema<
  typeof StocksEpsTrendAnalysisSchema
>;

export const StocksCashDebtTrendAnalysisSchema = {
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

export type StocksCashDebtTrendAnalysis = FromSchema<
  typeof StocksCashDebtTrendAnalysisSchema
>;

export const StocksReturnOfCapitalTrendAnalysisSchema = {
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
    return_of_capital: {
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

export type StocksReturnOfCapitalTrendAnalysis = FromSchema<
  typeof StocksReturnOfCapitalTrendAnalysisSchema
>;

export const StocksPriceDataLatestSchema = {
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
    },
    price_usd: {
      type: 'number',
    },
    opening_price_local_curr: {
      type: 'number',
    },
    opening_price_usd: {
      type: 'number',
    },
    closing_price_local_curr: {
      type: 'number',
    },
    closing_price_usd: {
      type: 'number',
    },
    day_price_change_local_curr: {
      type: 'number',
    },
    day_price_change_usd: {
      type: 'number',
    },
    day_price_change_pct: {
      type: 'number',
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
    currency_code: {
      type: 'string',
    },
    volume: {
      type: 'integer',
    },
    volume_30d: {
      type: 'integer',
    },
    market_cap_local_curr: {
      type: 'number',
    },
    market_cap_usd: {
      type: 'number',
    },
    captured_at: {
      type: 'string',
    },
  },
} as const;

export type StocksPriceDataLatest = FromSchema<
  typeof StocksPriceDataLatestSchema
>;

export const StocksFundingSourcesAnalysisSchema = {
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

export type StocksFundingSourcesAnalysis = FromSchema<
  typeof StocksFundingSourcesAnalysisSchema
>;
