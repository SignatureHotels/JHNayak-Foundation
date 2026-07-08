import { FromSchema } from 'json-schema-to-ts';

/**
 * Aligned with semantic_db.vw_technical_indicator_v2
 */
export const TechnicalIndicatorV2Schema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    stock_id: { type: ['integer', 'null'] },
    ticker: { type: ['string', 'null'] },
    evidence_date: { type: ['string', 'null'] },
    tech_signal: { type: ['string', 'null'] },
    technical_score: { type: ['number', 'null'] },
    tech_trend: { type: ['string', 'null'] },
    tech_macd: { type: ['string', 'null'] },
    tech_rsi: { type: ['number', 'null'] },
    tech_volume: { type: ['number', 'null'] },
  },
} as const;

export type TechnicalIndicatorV2 = FromSchema<
  typeof TechnicalIndicatorV2Schema
>;

/**
 * Aligned with semantic_db.vw_technical_indicator_analysis
 */
export const TechnicalIndicatorAnalysisSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    stock_id: { type: ['integer', 'null'] },
    ticker: { type: ['string', 'null'] },
    analysis_date: { type: ['string', 'null'] },
    sort_order: { type: ['integer', 'null'] },
    metric: { type: ['string', 'null'] },
    value: { type: ['number', 'null'] },
    status: { type: ['string', 'null'] },
    interpretation: { type: ['string', 'null'] },
  },
} as const;

export type TechnicalIndicatorAnalysis = FromSchema<
  typeof TechnicalIndicatorAnalysisSchema
>;

/**
 * Aligned with semantic_db.vw_enhanced_composite_signals
 */
export const EnhancedCompositeSignalSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    id: { type: ['integer', 'null'] },
    stock_id: { type: ['integer', 'null'] },
    ticker: { type: ['string', 'null'] },
    timeframe: { type: ['string', 'null'] },
    signal_time: { type: ['string', 'null'] },
    composite_code: { type: ['string', 'null'] },
    composite_name: { type: ['string', 'null'] },
    direction: { type: ['string', 'null'] },
    strength: { type: ['string', 'null'] },
    confidence_score: { type: ['number', 'null'] },
    technical_score: { type: ['number', 'null'] },
    sentiment_score: { type: ['number', 'null'] },
    sentiment_label: { type: ['string', 'null'] },
    news_sentiment_score: { type: ['number', 'null'] },
    news_confirmation: { type: ['boolean', 'null'] },
    volume_confirmation: { type: ['boolean', 'null'] },
    interpretation: { type: ['string', 'null'] },
    trigger_reason: { type: ['string', 'null'] },
    evidence: {},
    created_at: { type: ['string', 'null'] },
    conditions: {},
  },
} as const;

export type EnhancedCompositeSignal = FromSchema<
  typeof EnhancedCompositeSignalSchema
>;

/**
 * Aligned with semantic_db.vw_technical_ai_outlook
 */
export const TechnicalAiOutlookSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    id: { type: ['integer', 'null'] },
    stock_id: { type: ['integer', 'null'] },
    ticker: { type: ['string', 'null'] },
    timeframe: { type: ['string', 'null'] },
    outlook_date: { type: ['string', 'null'] },
    confidence_level: { type: ['integer', 'null'] },
    technical_bias: { type: ['string', 'null'] },
    key_drivers: {},
    risk_vectors: {},
    recommended_action: { type: ['string', 'null'] },
    stop_loss: { type: ['number', 'null'] },
    target_price: { type: ['number', 'null'] },
    support: { type: ['number', 'null'] },
    resistance: { type: ['number', 'null'] },
    created_at: { type: ['string', 'null'] },
    updated_at: { type: ['string', 'null'] },
  },
} as const;

export type TechnicalAiOutlook = FromSchema<typeof TechnicalAiOutlookSchema>;

/**
 * Aligned with semantic_db.vw_technical_ai_news_summary
 */
export const TechnicalAiNewsSummarySchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    stock_id: { type: ['integer', 'null'] },
    ticker: { type: ['string', 'null'] },
    news_date: { type: ['string', 'null'] },
    news_score: { type: ['number', 'null'] },
    news_count: { type: ['integer', 'null'] },
    news_tone: { type: ['string', 'null'] },
    sentiment_split: { type: ['string', 'null'] },
    sentiment: { type: ['string', 'null'] },
  },
} as const;

export type TechnicalAiNewsSummary = FromSchema<
  typeof TechnicalAiNewsSummarySchema
>;

/**
 * Aligned with semantic_db.vw_technical_ai_events
 */
export const TechnicalAiEventSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    id: { type: ['integer', 'null'] },
    stock_id: { type: ['integer', 'null'] },
    ticker: { type: ['string', 'null'] },
    news_item_id: { type: ['integer', 'null'] },
    published_at: { type: ['string', 'null'] },
    headline: { type: ['string', 'null'] },
    summary_short: { type: ['string', 'null'] },
    importance_score: { type: ['number', 'null'] },
    canonical_url: { type: ['string', 'null'] },
    news_category: { type: ['string', 'null'] },
    causality_type: { type: ['string', 'null'] },
    created_at: { type: ['string', 'null'] },
    updated_at: { type: ['string', 'null'] },
  },
} as const;

export type TechnicalAiEvent = FromSchema<typeof TechnicalAiEventSchema>;

/**
 * Aligned with semantic_db.vw_technical_alpha_score
 */
export const TechnicalAlphaScoreSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    id: { type: ['integer', 'null'] },
    stock_id: { type: ['integer', 'null'] },
    ticker: { type: ['string', 'null'] },
    score_date: { type: ['string', 'null'] },
    alpha_score: { type: ['number', 'null'] },
    confidence_score: { type: ['number', 'null'] },
    confidence_level: { type: ['string', 'null'] },
    recommendation: { type: ['string', 'null'] },
    score_status: { type: ['string', 'null'] },
    technical_score: { type: ['number', 'null'] },
    sentiment_score: { type: ['number', 'null'] },
    news_score: { type: ['number', 'null'] },
    event_score: { type: ['number', 'null'] },
    fundamental_score: { type: ['number', 'null'] },
    technical_direction: { type: ['string', 'null'] },
    final_sentiment_label: { type: ['string', 'null'] },
    final_news_label: { type: ['string', 'null'] },
    final_event_label: { type: ['string', 'null'] },
    calculation_version: { type: ['string', 'null'] },
    created_at: { type: ['string', 'null'] },
    updated_at: { type: ['string', 'null'] },
  },
} as const;

export type TechnicalAlphaScore = FromSchema<typeof TechnicalAlphaScoreSchema>;

/**
 * Aligned with semantic_db.vw_technical_sentiment_score
 */
export const TechnicalSentimentScoreSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    id: { type: ['integer', 'null'] },
    stock_id: { type: ['integer', 'null'] },
    ticker: { type: ['string', 'null'] },
    score_date: { type: ['string', 'null'] },
    daily_sentiment: { type: ['number', 'null'] },
    current_sentiment_score: { type: ['number', 'null'] },
    yesterday_sentiment: { type: ['number', 'null'] },
    avg_7d_sentiment: { type: ['number', 'null'] },
    avg_30d_sentiment: { type: ['number', 'null'] },
    final_sentiment_score: { type: ['number', 'null'] },
    final_sentiment_label: { type: ['string', 'null'] },
    total_messages: { type: ['integer', 'null'] },
    positive_count: { type: ['integer', 'null'] },
    neutral_count: { type: ['integer', 'null'] },
    negative_count: { type: ['integer', 'null'] },
    sentiment_reasons: {},
    calculation_version: { type: ['string', 'null'] },
    created_at: { type: ['string', 'null'] },
    updated_at: { type: ['string', 'null'] },
  },
} as const;

export type TechnicalSentimentScore = FromSchema<
  typeof TechnicalSentimentScoreSchema
>;

/**
 * Aligned with semantic_db.vw_technical_news_score
 */
export const TechnicalNewsScoreSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    id: { type: ['integer', 'null'] },
    stock_id: { type: ['integer', 'null'] },
    ticker: { type: ['string', 'null'] },
    score_date: { type: ['string', 'null'] },
    news_window_start: { type: ['string', 'null'] },
    news_window_end: { type: ['string', 'null'] },
    news_count: { type: ['integer', 'null'] },
    final_news_score: { type: ['number', 'null'] },
    final_news_label: { type: ['string', 'null'] },
    key_drivers: {},
    calculation_version: { type: ['string', 'null'] },
    created_at: { type: ['string', 'null'] },
    updated_at: { type: ['string', 'null'] },
  },
} as const;

export type TechnicalNewsScore = FromSchema<typeof TechnicalNewsScoreSchema>;

/**
 * Aligned with semantic_db.vw_technical_events_score
 */
export const TechnicalEventsScoreSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    stock_id: { type: ['integer', 'null'] },
    ticker: { type: ['string', 'null'] },
    score_date: { type: ['string', 'null'] },
    event_date: { type: ['string', 'null'] },
    earning: { type: ['boolean', 'null'] },
    event_score: { type: ['number', 'null'] },
    final_event_label: { type: ['string', 'null'] },
    event_type: { type: ['string', 'null'] },
    event_direction: { type: ['string', 'null'] },
    inspect: { type: ['string', 'null'] },
    news_item_id: { type: ['integer', 'null'] },
    source_published_at: { type: ['string', 'null'] },
    headline: { type: ['string', 'null'] },
    calculation_version: { type: ['string', 'null'] },
    created_at: { type: ['string', 'null'] },
    updated_at: { type: ['string', 'null'] },
  },
} as const;

export type TechnicalEventsScore = FromSchema<typeof TechnicalEventsScoreSchema>;

/**
 * Aligned with semantic_db.vw_stocks_fundamental_grades
 */
export const TechnicalFundamentalGradeSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    stock_id: { type: ['integer', 'null'] },
    ticker: { type: ['string', 'null'] },
    grading_date: { type: ['string', 'null'] },
    sector: { type: ['string', 'null'] },
    final_score: { type: ['number', 'null'] },
    grade: { type: ['string', 'null'] },
    sub_sector: { type: ['string', 'null'] },
    positive_drivers: {},
    negative_drivers: {},
  },
} as const;

export type TechnicalFundamentalGrade = FromSchema<
  typeof TechnicalFundamentalGradeSchema
>;
