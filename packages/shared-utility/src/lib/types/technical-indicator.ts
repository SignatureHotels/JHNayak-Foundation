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
    tech_score: { type: ['integer', 'null'] },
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
