import type { FromSchema } from 'json-schema-to-ts';
import type { PaginatedResponse } from './portfolio';

export const NEWS_FEED_KINDS = [
  'all',
  'news',
  'events',
  'announcements',
] as const;

export type NewsFeedKindParam = (typeof NEWS_FEED_KINDS)[number];

export const NEWS_FEED_ITEM_KINDS = [
  'news',
  'event',
  'announcement',
] as const;

export type NewsFeedItemKind = (typeof NEWS_FEED_ITEM_KINDS)[number];

/** Normalized row from `vw_stock_causality_news_feed` for all news UIs. */
export const NewsFeedItemSchema = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    kind: { type: 'string', enum: [...NEWS_FEED_ITEM_KINDS] },
    news_item_id: { type: ['number', 'string', 'null'] },
    stock_id: { type: 'number' },
    ticker: { type: ['string', 'null'] },
    canonical_ticker: { type: ['string', 'null'] },
    company_name: { type: ['string', 'null'] },
    headline: { type: 'string' },
    summary_short: { type: ['string', 'null'] },
    source_name: { type: ['string', 'null'] },
    source_domain: { type: ['string', 'null'] },
    source_type: { type: ['string', 'null'] },
    published_at: { type: ['string', 'null'] },
    fetched_at: { type: ['string', 'null'] },
    canonical_url: { type: ['string', 'null'] },
    sentiment_score: { type: ['number', 'null'] },
    sentiment_label: { type: ['string', 'null'] },
    portfolio_id: { type: ['number', 'null'] },
    news_id: { type: ['number', 'null'] },
    user_id: { type: ['number', 'null'] },
    market_name: { type: ['string', 'null'] },
  },
  required: ['id', 'kind', 'stock_id', 'headline'],
  additionalProperties: false,
} as const;

export type NewsFeedItem = FromSchema<typeof NewsFeedItemSchema>;

export type NewsFeedPaginated = PaginatedResponse<NewsFeedItem>;
