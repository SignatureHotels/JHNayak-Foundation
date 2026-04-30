import { FromSchema } from 'json-schema-to-ts';

export const StocksIndicatorsSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    stock_id: {
      type: 'integer',
    },
    ticker: {
      type: 'string',
    },
    indicator_name: {
      type: 'string',
    },
    value: {
      type: 'number',
    },
    recorded_at: {
      type: 'string',
    },
  },
} as const;

export type StocksIndicators = FromSchema<
  typeof StocksIndicatorsSchema
>;

export const InstrumentPricesSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    instrument_id: {
      type: 'integer',
    },
    price_date: {
      type: 'string',
    },
    price_local_curr: {
      type: 'number',
    },
    price_usd: {
      type: 'number',
    },
    close_price_local_curr: {
      type: 'number',
    },
    close_price_usd: {
      type: 'number',
    },
    open_price_local_curr: {
      type: 'number',
    },
    open_price_usd: {
      type: 'number',
    },
    local_currency: {
      type: 'string',
    },
    volume: {
      type: 'integer',
    },
  },
} as const;

export type InstrumentPrices = FromSchema<
  typeof InstrumentPricesSchema
>;

export const ForexRatesSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    source_currency: {
      type: 'string',
    },
    target_currency: {
      type: 'string',
    },
    exchange_rate: {
      type: 'number',
    },
    rate_date: {
      type: 'string',
    },
  },
} as const;

export type ForexRates = FromSchema<
  typeof ForexRatesSchema
>;

export const BenchmarkHistorySchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    benchmark_id: {
      type: 'integer',
    },
    benchmark_name: {
      type: 'string',
    },
    valuation_date: {
      type: 'string',
    },
    benchmark_value_local_curr: {
      type: 'number',
    },
    benchmark_value_usd: {
      type: 'number',
    },
    local_currency: {
      type: 'string',
    },
    created_at: {
      type: 'string',
    },
  },
} as const;

export type BenchmarkHistory = FromSchema<
  typeof BenchmarkHistorySchema
>;

export const InstrumentCorrelationMatrixLatestSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    correlation_id: {
      type: 'integer',
    },
    entity_a: {
      type: 'string',
    },
    entity_b: {
      type: 'string',
    },
    correlation_value: {
      type: 'number',
    },
    calculated_at: {
      type: 'string',
    },
  },
} as const;

export type InstrumentCorrelationMatrixLatest = FromSchema<
  typeof InstrumentCorrelationMatrixLatestSchema
>;

export const StockVsBenchmarkVolatilitySchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    stock_id: {
      type: 'integer',
    },
    stock_symbol: {
      type: 'string',
    },
    period: {
      type: 'string',
    },
    stock_volatility: {
      type: 'number',
    },
    benchmark_symbol: {
      type: 'string',
    },
    benchmark_volatility: {
      type: 'number',
    },
    relative_ratio: {
      type: 'number',
    },
  },
} as const;

export type StockVsBenchmarkVolatility = FromSchema<
  typeof StockVsBenchmarkVolatilitySchema
>;

export const StocksUpcomingEventsSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    event_id: {
      type: 'integer',
    },
    stock_id: {
      type: 'integer',
    },
    event_type: {
      type: 'string',
    },
    event_description: {
      type: 'string',
    },
    event_source: {
      type: 'string',
    },
    expected_event_time: {
      type: 'string',
    },
    created_at: {
      type: 'string',
    },
  },
} as const;

export type StocksUpcomingEvents = FromSchema<
  typeof StocksUpcomingEventsSchema
>;

export const StocksDriverAnalysisSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    driver_id: {
      type: 'integer',
    },
    stock_id: {
      type: 'integer',
    },
    driver_name: {
      type: 'string',
    },
    analysis_text: {
      type: 'string',
    },
    impact_score: {
      type: 'number',
    },
    analysis_period: {
      type: 'string',
    },
    analyzed_date: {
      type: 'string',
    },
  },
} as const;

export type StocksDriverAnalysis = FromSchema<
  typeof StocksDriverAnalysisSchema
>;

export const StocksInsightsAiSummarySchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    summary_id: {
      type: 'integer',
    },
    stock_id: {
      type: 'integer',
    },
    summary_text: {
      type: 'string',
    },
    generated_at: {
      type: 'string',
    },
  },
} as const;

export type StocksInsightsAiSummary = FromSchema<
  typeof StocksInsightsAiSummarySchema
>;

export interface StockInsightsAiSummarySection {
  section: string;
  business_description?: string;
  competitive_positioning?: string;
  analyst_view?: string;
  industry_environment?: string;
  macro_considerations?: string;
  revenue_analysis?: string;
  profitability?: string;
  cash_flow?: string;
  valuation_analysis?: string;
  valuation_framework?: string;
  what_is_priced_in?: string;
  catalysts?: string;
  price_trend?: string;
  technical_levels?: string;
  market_signals?: string;
  upcoming_events?: string;
  key_catalysts?: string;
  primary_risk?: string;
  secondary_risks?: string;
  risk_status?: string;
  risk_level?: string;
  bull_scenario?: string;
  base_scenario?: string;
  bear_scenario?: string;
  business_quality?: string;
  financial_health?: string;
  momentum?: string;
  valuation?: string;
  conclusion?: string;
  metrics?: Record<string, any>;
  ratios_summary?: Record<string, any>;
  summary?: string; // Fallback for portfolio sections
}

export interface StockInsightsAiSummaryJSON {
  success: boolean;
  stock_id: number;
  ticker: string;
  company_name: string;
  generated_at: string;
  sections: StockInsightsAiSummarySection[];
  revenue_growth: Array<{
    label: string;
    fiscal_year: number;
    growth_usd: number;
    growth_million: number;
  }>;
  metadata?: Record<string, any>;
}

/**
 * Aligned with semantic `vw_stocks_details` (no `portfolio_id` or position `value_*` columns).
 */
export const StocksDetailsSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    stock_id: {
      type: 'integer',
    },
    ticker: {
      type: 'string',
    },
    company_name: {
      type: 'string',
    },
    sector: {
      type: ['string', 'null'],
    },
    country_name: {
      type: ['string', 'null'],
    },
    action: {
      type: ['string', 'null'],
    },
    quantity: {
      type: 'number',
    },
    priority: {
      type: 'integer',
    },
    last_updated: {
      type: ['string', 'null'],
    },
    local_currency: {
      type: 'string',
    },
    last_price_local_curr: {
      type: 'number',
    },
    last_price_usd: {
      type: 'number',
    },
    off_market_price_local_curr: {
      type: 'number',
    },
    off_market_price_usd: {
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
    volume: {
      type: 'number',
    },
    volume_30d: {
      type: ['number', 'null'],
    },
    off_market_volume: {
      type: ['number', 'null'],
    },
    off_market_volume_30d: {
      type: ['number', 'null'],
    },
    sentiment_score: {
      type: ['number', 'null'],
    },
    sentiment_label: {
      type: ['string', 'null'],
    },
    flag_type: {
      type: ['string', 'null'],
    },
    flag_description: {
      type: ['string', 'null'],
    },
    price_date: {
      type: ['string', 'null'],
    },
    country_name_display: {
      type: ['string', 'null'],
    },
    canonical_ticker: {
      type: ['string', 'null'],
    },
    sentiment_reasons: {
      type: ['object', 'string', 'null'],
    },
  },
} as const;

export type StocksDetails = FromSchema<typeof StocksDetailsSchema>;

export const StocksEventsSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    event_id: {
      type: 'integer',
    },
    stock_id: {
      type: 'integer',
    },
    ticker: {
      type: 'string',
    },
    event_time: {
      type: 'string',
    },
    event_type: {
      type: 'string',
    },
    event_description: {
      type: 'string',
    },
    event_source: {
      type: 'string',
    },
    created_at: {
      type: 'string',
    },
  },
} as const;

export type StocksEvents = FromSchema<typeof StocksEventsSchema>;

/**
 * Aligned with semantic `vw_stocks_market_alerts`.
 */
export const StocksMarketAlertsSchema = {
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

export type StocksMarketAlerts = FromSchema<typeof StocksMarketAlertsSchema>;

export const StocksPriceVolatilitySchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    stock_id: {
      type: 'integer',
    },
    calc_date: {
      type: 'string',
    },
    period: {
      type: 'string',
    },
    volatility: {
      type: ['number', 'null'],
    },
    local_currency: {
      type: 'string',
    },
  },
} as const;

export type StocksPriceVolatility = FromSchema<
  typeof StocksPriceVolatilitySchema
>;

export const InstrumentPriceVolatilitySchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    instrument_id: {
      type: 'integer',
    },
    calc_date: {
      type: 'string',
    },
    period: {
      type: 'string',
    },
    volatility: {
      type: ['number', 'null'],
    },
    currency: {
      type: 'string',
    },
  },
} as const;

export type InstrumentPriceVolatility = FromSchema<
  typeof InstrumentPriceVolatilitySchema
>;

