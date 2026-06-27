import { Injectable } from '@nestjs/common';
import { sql } from 'drizzle-orm';
import {
  NewsFeedItem,
  NewsFeedKindParam,
  PaginatedResponse,
} from '@ef-workspace/shared-utility';
import { QueryEngine } from '../../../common/query-engine';
import {
  buildStockNewsFeedWhereClause,
  buildStocksEventsWhereClause,
  CAUSALITY_NEWS_FEED_SELECT_SQL,
  MERGED_CAUSALITY_BRANCH_SELECT_SQL,
  MERGED_STOCKS_EVENT_BRANCH_SELECT_SQL,
  STOCKS_EVENTS_SELECT_SQL,
} from '../news-query-helpers';
import {
  mapMergedStockFeedRow,
} from './news-feed-mappers';
import { buildPaginatedResponse, normalizePagination } from './news-pagination.helpers';
import type { CausalityNewsFeedRow, MergedStockFeedRow } from '@ef-workspace/shared-utility';
import {
  CAUSALITY_DEDUP_KEY_SQL,
  CAUSALITY_EFFECTIVE_DATE_SQL,
  causalityNewsFeedViewSql,
  computeMergeBranchCap,
  stocksEventsViewSql,
} from './news-sql.constants';

@Injectable()
export class NewsStockFeedService {
  constructor(private readonly queryEngine: QueryEngine) {}

  async queryMergedStockFeed(
    stockId: number,
    limit: number,
    offset: number,
    kind: NewsFeedKindParam,
    startDate?: string,
    endDate?: string,
    search?: string,
    includeTotal = false
  ): Promise<PaginatedResponse<NewsFeedItem>> {
    const causalityWhere = buildStockNewsFeedWhereClause(
      stockId,
      kind,
      startDate,
      endDate,
      search
    );
    const stocksEventsWhere = buildStocksEventsWhereClause(
      stockId,
      startDate,
      endDate,
      search
    );
    const causalityView = causalityNewsFeedViewSql();
    const stocksEventsView = stocksEventsViewSql();

    const { numLimit, numOffset } = normalizePagination(limit, offset);
    const rowsLimit = includeTotal ? numLimit : numLimit + 1;
    const branchCap = computeMergeBranchCap(numOffset, numLimit);

    const rows = await this.queryEngine.executeSql<MergedStockFeedRow>`
      WITH causality_ranked AS (
        SELECT DISTINCT ON (${CAUSALITY_DEDUP_KEY_SQL})
          ${CAUSALITY_NEWS_FEED_SELECT_SQL},
          ${CAUSALITY_EFFECTIVE_DATE_SQL} AS sort_ts
        FROM ${causalityView}
        WHERE ${causalityWhere}
        ORDER BY ${CAUSALITY_DEDUP_KEY_SQL}, ${CAUSALITY_EFFECTIVE_DATE_SQL} DESC NULLS LAST, fetched_at DESC NULLS LAST
      ),
      causality_deduped AS (
        SELECT * FROM causality_ranked
        ORDER BY sort_ts DESC NULLS LAST, fetched_at DESC NULLS LAST
        LIMIT ${branchCap}
      ),
      stocks_events_rows AS (
        SELECT
          ${STOCKS_EVENTS_SELECT_SQL},
          COALESCE(event_time, created_at) AS sort_ts
        FROM ${stocksEventsView}
        WHERE ${stocksEventsWhere}
        ORDER BY COALESCE(event_time, created_at) DESC NULLS LAST, created_at DESC NULLS LAST
        LIMIT ${branchCap}
      ),
      merged AS (
        SELECT ${MERGED_CAUSALITY_BRANCH_SELECT_SQL}
        FROM causality_deduped
        UNION ALL
        SELECT ${MERGED_STOCKS_EVENT_BRANCH_SELECT_SQL}
        FROM stocks_events_rows
      )
      SELECT * FROM merged
      ORDER BY sort_ts DESC NULLS LAST, fetched_at DESC NULLS LAST, published_at DESC NULLS LAST
      LIMIT ${rowsLimit} OFFSET ${numOffset}
    `;

    const dataRows = includeTotal ? rows.rows : rows.rows.slice(0, numLimit);
    let hasNextPage = !includeTotal && rows.rows.length > numLimit;
    let total = numOffset + dataRows.length;

    if (includeTotal) {
      const countResult = await this.queryEngine.executeSql<{ count: string }>`
        WITH causality_deduped AS (
          SELECT DISTINCT ON (${CAUSALITY_DEDUP_KEY_SQL}) 1
          FROM ${causalityView}
          WHERE ${causalityWhere}
          ORDER BY ${CAUSALITY_DEDUP_KEY_SQL}, ${CAUSALITY_EFFECTIVE_DATE_SQL} DESC NULLS LAST, fetched_at DESC NULLS LAST
        ),
        stocks_events_rows AS (
          SELECT 1
          FROM ${stocksEventsView}
          WHERE ${stocksEventsWhere}
        )
        SELECT (
          (SELECT COUNT(*)::bigint FROM causality_deduped)
          + (SELECT COUNT(*)::bigint FROM stocks_events_rows)
        )::text AS count
      `;
      total = parseInt(countResult.rows[0]?.count || '0', 10);
      hasNextPage = numOffset + numLimit < total;
    } else if (hasNextPage) {
      total += 1;
    }

    const items = dataRows.map((row) => mapMergedStockFeedRow(row, stockId));

    return buildPaginatedResponse(
      items,
      total,
      numLimit,
      numOffset,
      hasNextPage
    );
  }

  async queryDedupedCausalityFeed(
    whereClause: ReturnType<typeof sql>,
    limit: number,
    offset: number,
    includeTotal: boolean
  ): Promise<{
    rows: CausalityNewsFeedRow[];
    total: number;
    hasNextPage: boolean;
  }> {
    const viewRef = causalityNewsFeedViewSql();
    const { numLimit, numOffset } = normalizePagination(limit, offset);
    const rowsLimit = includeTotal ? numLimit : numLimit + 1;

    const rows = await this.queryEngine.executeSql<CausalityNewsFeedRow>`
      SELECT ${CAUSALITY_NEWS_FEED_SELECT_SQL} FROM (
        SELECT DISTINCT ON (${CAUSALITY_DEDUP_KEY_SQL}) ${CAUSALITY_NEWS_FEED_SELECT_SQL}
        FROM ${viewRef}
        WHERE ${whereClause}
        ORDER BY ${CAUSALITY_DEDUP_KEY_SQL}, ${CAUSALITY_EFFECTIVE_DATE_SQL} DESC NULLS LAST, fetched_at DESC NULLS LAST
      ) AS deduped
      ORDER BY
        ${CAUSALITY_EFFECTIVE_DATE_SQL} DESC NULLS LAST,
        fetched_at DESC NULLS LAST
      LIMIT ${rowsLimit} OFFSET ${numOffset}
    `;

    const dataRows = includeTotal ? rows.rows : rows.rows.slice(0, numLimit);
    let total = numOffset + dataRows.length;
    let hasNextPage = !includeTotal && rows.rows.length > numLimit;

    if (includeTotal) {
      const countResult = await this.queryEngine.executeSql<{ count: string }>`
        SELECT COUNT(*)::text AS count FROM (
          SELECT DISTINCT ON (${CAUSALITY_DEDUP_KEY_SQL}) 1
          FROM ${viewRef}
          WHERE ${whereClause}
          ORDER BY ${CAUSALITY_DEDUP_KEY_SQL}, ${CAUSALITY_EFFECTIVE_DATE_SQL} DESC NULLS LAST, fetched_at DESC NULLS LAST
        ) t
      `;
      total = parseInt(countResult.rows[0]?.count || '0', 10);
      hasNextPage = numOffset + numLimit < total;
    } else if (hasNextPage) {
      total += 1;
    }

    return { rows: dataRows, total, hasNextPage };
  }
}
