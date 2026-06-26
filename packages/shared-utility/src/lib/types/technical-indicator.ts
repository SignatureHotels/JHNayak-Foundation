import { FromSchema } from 'json-schema-to-ts';

/**
 * Aligned with semantic_db.vw_technical_sentiment_daily
 */
export const TechnicalSentimentDailySchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    stock_id: { type: ['integer', 'null'] },
    ticker: { type: ['string', 'null'] },
    evidence_date: { type: ['string', 'null'] },
    tech_signal: { type: ['string', 'null'] },
    technical_score: { type: ['number', 'null'] },
    news_score: { type: ['number', 'null'] },
    tech_trend: { type: ['string', 'null'] },
    tech_macd: { type: ['string', 'null'] },
    tech_rsi: { type: ['number', 'null'] },
    tech_volume: { type: ['number', 'null'] },
    sent_score: { type: ['number', 'null'] },
    sent_label: { type: ['string', 'null'] },
    sent_mentions: { type: ['integer', 'null'] },
    sent_trending: { type: ['number', 'null'] },
    sent_themes: {},
  },
} as const;

export type TechnicalSentimentDaily = FromSchema<
  typeof TechnicalSentimentDailySchema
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
