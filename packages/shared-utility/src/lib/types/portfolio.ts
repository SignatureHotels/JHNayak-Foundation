import { FromSchema } from 'json-schema-to-ts';

export interface UserPortfolio {
  portfolio_id: number;
  owner_id: string;
  portfolio_name: string;
  user_id?: number;
  created_at?: string;
}

export const PortfolioSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {},
} as const;

export type Portfolio = FromSchema<typeof PortfolioSchema>;

/**
 * Aligned with semantic `vw_ticker_search` (and optional legacy fields from search API mappers).
 */
export const TickerSearchSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    // vw_ticker_search columns
    id: { type: ['string', 'null'] },
    symbol: { type: ['string', 'null'] },
    company_name: { type: ['string', 'null'] },
    exchange_code: { type: ['string', 'null'] },
    currency: { type: ['string', 'null'] },
    country: { type: ['string', 'null'] },
    fmp_available: { type: ['boolean', 'null'] },
    data_source: { type: ['string', 'null'] },
    canonical_symbol: { type: ['string', 'null'] },
    base_symbol: { type: ['string', 'null'] },
    market_code: { type: ['string', 'null'] },
    country_code: { type: ['string', 'null'] },
    country_name_display: { type: ['string', 'null'] },
    provider_name: { type: ['string', 'null'] },
    provider_symbol: { type: ['string', 'null'] },
    provider_exchange_code: { type: ['string', 'null'] },
    stock_id: { type: ['integer', 'null'] },
    is_primary_resolution: { type: ['boolean', 'null'] },
    is_active: { type: ['boolean', 'null'] },
    alias_type: { type: ['string', 'null'] },
    is_ambiguous: { type: ['boolean', 'null'] },
    canonical_ticker: { type: ['string', 'null'] },
    // Legacy / external search API fields (kept for backward compatibility)
    catalog_id: { type: ['string', 'null'] },
    ticker: { type: ['string', 'null'] },
    provider_ticker: { type: ['string', 'null'] },
    country_name: { type: ['string', 'null'] },
  },
} as const;
export type TickerSearch = FromSchema<typeof TickerSearchSchema>;

export const PortfolioSectorWiseStocksAllocationSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    user_id: {
      type: 'integer',
    },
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
    user_id: {
      type: 'integer',
    },
    market_name: {
      type: 'string',
    },
    source_type: {
      type: 'string',
    },
    canonical_ticker: {
      type: ['string', 'null'],
    },
  },
} as const;

export type PortfolioStocksMarketNews = FromSchema<
  typeof PortfolioStocksMarketNewsSchema
>;

export const PortfolioStocksMarketAlertsSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    portfolio_id: {
      type: 'integer',
    },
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
    user_id: {
      type: 'integer',
    },
    market_name: {
      type: 'string',
    },
    canonical_ticker: {
      type: ['string', 'null'],
    },
  },
} as const;

export type PortfolioStocksMarketAlerts = FromSchema<
  typeof PortfolioStocksMarketAlertsSchema
>;

export const PortfolioStocksUpcomingEarningsSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    portfolio_id: {
      type: 'integer',
    },
    stock_id: {
      type: 'integer',
    },
    ticker: {
      type: 'string',
    },
    company_name: {
      type: 'string',
    },
    market_cap_local_curr: {
      type: 'number',
    },
    market_cap_usd: {
      type: 'number',
    },
    earnings_date: {
      type: 'string',
    },
    estimated_eps_local_curr: {
      type: 'number',
    },
    estimated_eps_usd: {
      type: 'number',
    },
    user_id: {
      type: 'integer',
    },
    market_name: {
      type: 'string',
    },
    canonical_ticker: {
      type: ['string', 'null'],
    },
  },
} as const;

export type PortfolioStocksUpcomingEarnings = FromSchema<
  typeof PortfolioStocksUpcomingEarningsSchema
>;

export const PortfolioBenchmarkDrawdownValueTrendSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    user_id: {
      type: 'integer',
    },
    portfolio_id: {
      type: 'integer',
    },
    valuation_date: {
      type: 'string',
    },
    portfolio_value_local_curr: {
      type: 'number',
    },
    portfolio_value_usd: {
      type: 'number',
    },
    benchmark_name: {
      type: 'string',
    },
    benchmark_value_local_curr: {
      type: 'number',
    },
    benchmark_value_usd: {
      type: 'number',
    },
    drawdown_value_local_curr: {
      type: 'number',
    },
    drawdown_value_usd: {
      type: 'number',
    },
  },
} as const;

export type PortfolioBenchmarkDrawdownValueTrend = FromSchema<
  typeof PortfolioBenchmarkDrawdownValueTrendSchema
>;

/**
 * Aligned with semantic `vw_portfolio_stocks_details`.
 * `catalog_id` is optional and may be supplied by API mappers when not on the view.
 */

export const PortfolioStocksDetailsSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    portfolio_id: {
      type: 'integer',
    },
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
      type: 'string',
    },
    country_name: {
      type: 'string',
    },
    action: {
      type: 'string',
    },
    quantity: {
      type: 'number',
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
    value_local_curr: {
      type: 'number',
    },
    value_usd: {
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
    volume: {
      type: 'number',
    },
    volume_30d: {
      type: 'number',
    },
    off_market_volume: {
      type: 'number',
    },
    off_market_volume_30d: {
      type: 'number',
    },
    sentiment_score: {
      type: 'number',
    },
    sentiment_label: {
      type: 'string',
    },
    flag_type: {
      type: 'string',
    },
    flag_description: {
      type: 'string',
    },
    sentiment_reasons: {
      type: ['object', 'string', 'null'],
    },
    price_date: {
      type: 'string',
    },
    priority: {
      type: 'integer',
      default: 0,
    },
    canonical_ticker: {
      type: ['string', 'null'],
    },
    country_name_display: {
      type: ['string', 'null'],
    },
    catalog_id: {
      type: ['string', 'null'],
    },
    /** From vw_portfolio_stocks_details; identifies which user's portfolio this row belongs to. */
    user_id: {
      type: ['integer', 'null'],
    },
    /** From ingest_db.portfolio_stocks; used for recency ordering in the grid. */
    last_updated: {
      type: ['string', 'null'],
    },
  },
} as const;

export type PortfolioStocksDetails = FromSchema<
  typeof PortfolioStocksDetailsSchema
>;

export const PortfolioSummarySchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    user_id: {
      type: 'integer',
    },
    portfolio_id: {
      type: 'integer',
    },
    portfolio_name: {
      type: 'string',
    },
    total_value_local_curr: {
      type: 'number',
    },
    total_value_usd: {
      type: 'number',
    },
    daily_profit_loss_local_curr: {
      type: 'number',
    },
    daily_profit_loss_usd: {
      type: 'number',
    },
    total_return_pct: {
      type: 'number',
    },
    sentiment_index: {
      type: 'number',
    },
    holdings: {
      type: 'integer',
    },
    sector_count: {
      type: 'integer',
    },
  },
} as const;

export type PortfolioSummary = FromSchema<typeof PortfolioSummarySchema>;

export const MarketSummarySchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    country_name: {
      type: 'string',
    },
    market_display: {
      type: 'string',
    },
    total_value_local_curr: {
      type: 'number',
    },
    total_value_usd: {
      type: 'number',
    },
    daily_profit_loss_local_curr: {
      type: 'number',
    },
    daily_profit_loss_usd: {
      type: 'number',
    },
    total_return_pct: {
      type: 'number',
    },
    sentiment_index: {
      type: 'number',
    },
    holdings: {
      type: 'integer',
    },
    sector_count: {
      type: 'integer',
    },
  },
} as const;

export type MarketSummary = FromSchema<typeof MarketSummarySchema>;

export const PortfolioAiAnalysisSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    portfolio_id: {
      type: 'integer',
    },
    analysis_category: {
      type: 'string',
    },
    analysis_text: {
      type: 'string',
    },
    created_at: {
      type: 'string',
    },
  },
} as const;

export type PortfolioAiAnalysis = FromSchema<typeof PortfolioAiAnalysisSchema>;

export const MarketAiAnalysisSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    user_id: {
      type: 'integer',
    },
    market_id: {
      type: 'integer',
    },
    market_name: {
      type: 'string',
    },
    analysis_category: {
      type: 'string',
    },
    analysis_text: {
      type: 'string',
    },
    created_at: {
      type: 'string',
    },
  },
} as const;

export type MarketAiAnalysis = FromSchema<typeof MarketAiAnalysisSchema>;

export interface PortfolioExecutiveSummarySection {
  section: string;
  summary: string;
  analyst_summary?: string;
  interpretation?: string;
  section_summary?: string;
  metrics?: Record<string, any>;
}

export interface PortfolioExecutiveSummaryJSON {
  success: boolean;
  portfolio_id: number;
  portfolio_name: string;
  generated_at: string;
  sections: PortfolioExecutiveSummarySection[];
  metadata: {
    data_sources_used: string[];
    benchmark_name: string;
    holdings_count: number;
    price_records?: number;
    earnings_events?: number;
    sentiment_records?: number;
    processing_time_ms: number;
  };
  error: string | null;
}

export const PortfolioStocksEventsSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    portfolio_id: {
      type: 'integer',
    },
    event_time: {
      type: 'string',
    },
    events: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          stock_id: {
            type: 'integer',
          },
          ticker: {
            type: 'string',
          },
          event_type: {
            type: 'string',
          },
          event_description: {
            type: 'string',
          },
        },
      },
    },
  },
} as const;

export type PortfolioStocksEvents = FromSchema<
  typeof PortfolioStocksEventsSchema
>;

export const StockMetricsDetailsSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    stock_metric_id: {
      type: 'integer',
    },
    stock_id: {
      type: 'integer',
    },
    metric_id: {
      type: 'integer',
    },
    metric_value: {
      type: 'number',
    },
    snapshot_timestamp: {
      type: 'string',
    },
    metric_name: {
      type: 'string',
    },
    metric_category: {
      type: 'string',
    },
    metric_unit: {
      type: 'string',
    },
  },
} as const;

export type StockMetricsDetails = FromSchema<typeof StockMetricsDetailsSchema>;

export const IndustryAverageMetricValuesSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    sector: {
      type: 'string',
    },
    metric_id: {
      type: 'integer',
    },
    metric_value: {
      type: 'number',
    },
    snapshot_timestamp: {
      type: 'string',
    },
    metric_name: {
      type: 'string',
    },
    metric_category: {
      type: 'string',
    },
    metric_unit: {
      type: 'string',
    },
  },
} as const;

export type IndustryAverageMetricValues = FromSchema<
  typeof IndustryAverageMetricValuesSchema
>;

/**
 * Schema for updating portfolio stock quantity
 * Uses portfolio_id + stock_id as composite key (since view doesn't have portfolio_stock_id)
 */
export const UpdatePortfolioStockQuantityRequestSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['quantity'],
  properties: {
    quantity: {
      type: 'number',
      minimum: 0,
    },
  },
} as const;

export type UpdatePortfolioStockQuantityRequest = FromSchema<
  typeof UpdatePortfolioStockQuantityRequestSchema
>;

/**
 * Response schema for portfolio stock quantity update
 * Returns the updated record from portfolio_stocks table
 */
export const UpdatePortfolioStockQuantityResponseSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    portfolio_stock_id: {
      type: 'integer',
    },
    portfolio_id: {
      type: 'integer',
    },
    stock_id: {
      type: 'integer',
    },
    quantity: {
      type: 'number',
    },
    last_updated: {
      type: 'string',
    },
  },
} as const;

export type UpdatePortfolioStockQuantityResponse = FromSchema<
  typeof UpdatePortfolioStockQuantityResponseSchema
>;

/**
 * Schema for creating a new portfolio
 */
export const CreatePortfolioRequestSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['name', 'tickers'],
  properties: {
    name: {
      type: 'string',
      minLength: 1,
    },
    tickers: {
      type: 'array',
      items: {
        type: 'string',
      },
    },
    catalog_ids: {
      type: 'array',
      items: {
        type: 'string',
      },
    },
    canonical_tickers: {
      type: 'array',
      items: {
        type: 'string',
      },
    },
  },
} as const;

export type CreatePortfolioRequest = FromSchema<
  typeof CreatePortfolioRequestSchema
>;

export const PortfolioStockFlagSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    flag_id: {
      type: 'integer',
    },
    stock_id: {
      type: 'integer',
    },
    flag_type: {
      type: 'string',
    },
    flag_description: {
      type: 'string',
    },
    created_at: {
      type: 'string',
    },
  },
} as const;

export type PortfolioStockFlag = FromSchema<typeof PortfolioStockFlagSchema>;

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasNextPage: boolean;
}

export type PortfolioStocksMarketNewsPaginated =
  PaginatedResponse<PortfolioStocksMarketNews>;
export type PortfolioStocksMarketAlertsPaginated =
  PaginatedResponse<PortfolioStocksMarketAlerts>;

export const UpdatePortfolioRequestSchema = {
  type: 'object',
  required: ['name', 'tickers'],
  properties: {
    name: { type: 'string' },
    tickers: { type: 'array', items: { type: 'string' } },
    catalog_ids: { type: 'array', items: { type: 'string' } },
    canonical_tickers: { type: 'array', items: { type: 'string' } },
  },
} as const;

export type UpdatePortfolioRequest = FromSchema<
  typeof UpdatePortfolioRequestSchema
>;

/**
 * Schema for updating portfolio stock action (Active, Inactive, Delete)
 */
export const UpdatePortfolioStockActionRequestSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['action'],
  properties: {
    action: {
      type: 'string',
      enum: ['Active', 'Inactive', 'Delete'],
    },
  },
} as const;

export type UpdatePortfolioStockActionRequest = FromSchema<
  typeof UpdatePortfolioStockActionRequestSchema
>;

/**
 * Response schema for portfolio stock action update
 */
export const UpdatePortfolioStockActionResponseSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    portfolio_stock_id: {
      type: 'integer',
    },
    portfolio_id: {
      type: 'integer',
    },
    stock_id: {
      type: 'integer',
    },
    action: {
      type: 'string',
    },
    last_updated: {
      type: 'string',
    },
  },
} as const;

export type UpdatePortfolioStockActionResponse = FromSchema<
  typeof UpdatePortfolioStockActionResponseSchema
>;

/**
 * Schema for updating portfolio stock priority
 */
export const UpdatePortfolioStockPriorityRequestSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['priority'],
  properties: {
    priority: {
      type: 'integer',
      minimum: 0,
    },
  },
} as const;

export type UpdatePortfolioStockPriorityRequest = FromSchema<
  typeof UpdatePortfolioStockPriorityRequestSchema
>;

/**
 * Response schema for portfolio stock priority update
 */
export const UpdatePortfolioStockPriorityResponseSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    portfolio_stock_id: {
      type: 'integer',
    },
    portfolio_id: {
      type: 'integer',
    },
    stock_id: {
      type: 'integer',
    },
    priority: {
      type: 'integer',
    },
    last_updated: {
      type: 'string',
    },
  },
} as const;

export type UpdatePortfolioStockPriorityResponse = FromSchema<
  typeof UpdatePortfolioStockPriorityResponseSchema
>;

/**
 * Ingestion Pipeline Types
 */
export interface IngestionTriggerRequest {
  tickers?: string[];
  catalog_ids?: string[];
  canonical_tickers?: string[];
  requested_by?: string;
  portfolio_id?: number;
}

export interface IngestionTriggerResponse {
  job_id: number;
  status: string;
  tickers: string[];
  canonical_tickers?: string[];
  catalog_ids?: string[];
  original_input_tickers?: string[];
  execution_tickers?: string[];
  message: string;
}

export interface IngestionStatusResponse {
  job_id: number;
  tickers: string[];
  execution_tickers?: string[];
  canonical_tickers?: string[];
  original_input_tickers?: string[];
  catalog_ids?: string[];
  status: 'running' | 'success' | 'failed';
  error_message: string | null;
  created_at: string;
  updated_at: string;
}

export interface StockIngestionJobProgress {
  request_id: number;
  portfolio_id: number | null;
  requested_tickers: string[];
  canonical_tickers?: string[];
  catalog_ids?: string[];
  original_input_tickers?: string[];
  execution_tickers?: string[];
  child_jobs_total: number;
  child_jobs_started: number;
  child_jobs_succeeded: number;
  child_jobs_failed: number;
  child_jobs_running: number;
  overall_status: string | null;
  core_status: string | null;
  ai_status: string | null;
  active_stage: string | null;
  progress_pct: number | null;
  ui_message: string | null;
  is_terminal: boolean;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
}
