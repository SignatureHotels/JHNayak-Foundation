import { sql } from 'drizzle-orm';
import { SCHEMA_NAMES, VIEW_NAMES } from '../../../common/database/constants';

/** Max rows read per source branch before SQL merge (bounds DISTINCT ON work). */
export const MERGE_BRANCH_CAP_MAX = 500;
export const MERGE_BRANCH_BUFFER = 75;

export const CAUSALITY_DEDUP_KEY_SQL = sql`COALESCE(NULLIF(BTRIM(canonical_url), ''), '::news_item_id::' || news_item_id::text)`;
export const CAUSALITY_EFFECTIVE_DATE_SQL = sql`COALESCE(published_at, fetched_at)`;

export const causalityNewsFeedViewSql = () =>
  sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCK_CAUSALITY_NEWS_FEED);

export const stocksEventsViewSql = () =>
  sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_EVENTS);

export const computeMergeBranchCap = (
  offset: number,
  limit: number,
  capMax = MERGE_BRANCH_CAP_MAX,
  buffer = MERGE_BRANCH_BUFFER
) => {
  const { numLimit, numOffset } = {
    numLimit: Math.min(Math.max(Number(limit) || 100, 1), 2000),
    numOffset: Math.max(Number(offset) || 0, 0),
  };
  return Math.min(capMax, numOffset + numLimit + buffer);
};
