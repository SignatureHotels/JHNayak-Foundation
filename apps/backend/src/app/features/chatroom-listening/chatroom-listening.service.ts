import { BadRequestException, Inject, Injectable, Logger } from '@nestjs/common';
import Redis from 'ioredis';
import { REDIS_CLIENT } from '../../common/redis/redis.constants';
import {
  StocksChatroomFilters,
  StocksSentimentAnalysis,
  StocksPriceDataHistory,
  StocksWordCloudMetrics,
  ChatroomStocksAlerts,
  ChatroomAiChatInteractions,
  ChatroomStocksNewsChat,
  ChatroomStocksChatSentiments,
  StocksSentimentLatest,
  PaginatedResponse,
} from '@ef-workspace/shared-utility';
import { SCHEMA_NAMES, TABLE_NAMES, VIEW_NAMES } from '../../common/database/constants';
import { QueryEngine } from '../../common/query-engine';
import { sql } from 'drizzle-orm';
import { applyYfinancePriceHistoryConfigToRows } from '../../common/yfinance-price-data.config';
import { STOCKS_PRICE_DATA_RETENTION_DAYS } from '../../common/price-history.constants';

import { HttpService } from '@nestjs/axios';

@Injectable()
export class ChatroomListeningService {
  private readonly logger = new Logger(ChatroomListeningService.name);

  constructor(
    private readonly queryEngine: QueryEngine,
    private readonly httpService: HttpService,
    @Inject(REDIS_CLIENT) private readonly redis: Redis
  ) { }

  async getStocksChatroomFilters(): Promise<StocksChatroomFilters[]> {
    const filters = await this.queryEngine
      .executeSql<StocksChatroomFilters>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_CHATROOM_FILTERS
      )}`;

    return filters.rows;
  }

  async getStocksSentimentAnalysis(
    stockId: number,
    startDate?: string,
    endDate?: string,
    sentimentLabel?: string
  ): Promise<StocksSentimentAnalysis[]> {
    if (!stockId) {
      throw new BadRequestException('Stock ID is required');
    }

    const conditions = [sql`stock_id = ${stockId}`];

    if (startDate) {
      conditions.push(sql`analyzed_at >= ${startDate}::timestamp`);
    }

    if (endDate) {
      conditions.push(sql`analyzed_at <= ${endDate}::timestamp`);
    }

    if (sentimentLabel && sentimentLabel !== 'all') {
      conditions.push(sql`sentiment_label = ${sentimentLabel}`);
    }

    const whereClause = sql.join(conditions, sql` AND `);

    const sentimentAnalysis = await this.queryEngine
      .executeSql<StocksSentimentAnalysis>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_SENTIMENT_ANALYSIS
      )} 
      WHERE ${whereClause} 
      ORDER BY analyzed_at`;

    return sentimentAnalysis.rows;
  }

  async getStocksPriceDataHistory(
    stockId: number,
    startDate?: string,
    endDate?: string
  ): Promise<StocksPriceDataHistory[]> {
    if (!stockId) {
      throw new BadRequestException('Stock ID is required');
    }

    const retentionFloorSql = sql`(CURRENT_DATE - ${STOCKS_PRICE_DATA_RETENTION_DAYS} * INTERVAL '1 day')::timestamp`;
    const conditions = [sql`stock_id = ${stockId}`];

    if (startDate) {
      conditions.push(
        sql`captured_at >= GREATEST(${startDate}::timestamp, ${retentionFloorSql})`
      );
    } else {
      conditions.push(sql`captured_at >= ${retentionFloorSql}`);
    }

    if (endDate) {
      conditions.push(sql`captured_at <= ${endDate}::timestamp`);
    }

    const whereClause = sql.join(conditions, sql` AND `);

    const priceData = await this.queryEngine
      .executeSql<StocksPriceDataHistory>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_PRICE_DATA_HISTORY
      )} 
      WHERE ${whereClause} 
      ORDER BY captured_at`;

    return applyYfinancePriceHistoryConfigToRows(priceData.rows);
  }

  async getStocksWordCloudMetrics(
    stockId: number
  ): Promise<StocksWordCloudMetrics[]> {
    if (!stockId) {
      throw new BadRequestException('Stock ID is required');
    }

    const wordCloudMetrics = await this.queryEngine
      .executeSql<StocksWordCloudMetrics>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_WORD_CLOUD_METRICS
      )} 
      WHERE stock_id = ${stockId} 
      ORDER BY recorded_at`;

    return wordCloudMetrics.rows;
  }

  /**
   * Paginated rows from `vw_stocks_market_alerts` (chatroom + legacy alert types).
   *
   * Chartroom **News** and **Announcements** in the UI do not hit this method: the client
   * calls `GET /news/stock/:stockId` with `kind=news` or `kind=announcements`.
   * That path always applies `mapping_status = valid`, `entity_type = stock`, and
   * `relation_type = primary_stock`, then kind-specific filters — see news-query-helpers.
   */
  async getChatroomStocksAlerts(
    stockId: number,
    limit = 250,
    offset = 0,
    startDate?: string,
    endDate?: string,
    alertTypes?: string[],
    excludeAlertTypes?: string[],
    includeTotal = false
  ): Promise<PaginatedResponse<ChatroomStocksAlerts>> {
    if (!stockId) {
      throw new BadRequestException('Stock ID is required');
    }

    const hasPositiveTypes = Array.isArray(alertTypes) && alertTypes.length > 0;
    const hasExclude =
      Array.isArray(excludeAlertTypes) && excludeAlertTypes.length > 0;

    const conditions = [sql`stock_id = ${stockId}`];

    if (hasPositiveTypes) {
      const normalizedTypes = alertTypes!.map((type) => type.toUpperCase());
      const typeConditions = normalizedTypes.map(
        (type) => sql`UPPER(TRIM(COALESCE(alert_type, ''))) = ${type}`
      );
      conditions.push(sql`(${sql.join(typeConditions, sql` OR `)})`);
    } else if (!hasExclude) {
      const defaultTypes = ['CHATROOM', 'NEWS', 'COMPANY_ANNOUNCEMENT'];
      const typeConditions = defaultTypes.map(
        (type) => sql`UPPER(TRIM(COALESCE(alert_type, ''))) = ${type}`
      );
      conditions.push(sql`(${sql.join(typeConditions, sql` OR `)})`);
    }

    if (hasExclude) {
      const normalizedExcludes = excludeAlertTypes!
        .map((t) => t.trim().toUpperCase())
        .filter(Boolean);
      for (const t of normalizedExcludes) {
        conditions.push(sql`UPPER(TRIM(COALESCE(alert_type, ''))) <> ${t}`);
      }
    }
    if (startDate) {
      conditions.push(sql`alert_date >= ${startDate}::timestamp`);
    }
    if (endDate) {
      conditions.push(sql`alert_date <= ${endDate}::timestamp`);
    }
    const whereClause = sql.join(conditions, sql` AND `);

    const numLimit = Math.max(1, Number(limit) || 1);
    const numOffset = Math.max(0, Number(offset) || 0);
    const rowsLimit = includeTotal ? numLimit : numLimit + 1;

    const finalQuery = sql`
      SELECT * FROM (
        SELECT DISTINCT ON (alert_id)
          alert_id,
          stock_id,
          stock_symbol,
          alert_type,
          description,
          source,
          alert_date,
          severity,
          url,
          status,
          created_at
        FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_MARKET_ALERTS)}
        WHERE ${whereClause}
        ORDER BY alert_id, alert_date DESC
      ) AS sub
      ORDER BY alert_date DESC, created_at DESC
      LIMIT ${rowsLimit} OFFSET ${numOffset}
    `;

    const rows = await this.queryEngine.executeSql<ChatroomStocksAlerts>`${finalQuery}`;
    const dataRows = includeTotal ? rows.rows : rows.rows.slice(0, numLimit);
    let hasNextPage = !includeTotal && rows.rows.length > numLimit;
    let total = numOffset + dataRows.length;

    if (includeTotal) {
      const countResult = await this.queryEngine.executeSql<{ count: string }>`
        SELECT COUNT(DISTINCT alert_id) as count
        FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_MARKET_ALERTS)}
        WHERE ${whereClause}
      `;
      total = parseInt(countResult.rows[0]?.count || '0', 10);
      hasNextPage = numOffset + numLimit < total;
    } else if (hasNextPage) {
      total += 1;
    }

    const page = Math.floor(numOffset / numLimit) + 1;

    return {
      data: dataRows,
      total,
      page,
      limit: numLimit,
      hasNextPage,
    };
  }

  async getChatroomAiChatInteractions(
    stockId: number,
    limit = 20,
    offset = 0,
    sessionId?: string,
    username?: string
  ): Promise<PaginatedResponse<ChatroomAiChatInteractions>> {
    if (!stockId) {
      throw new BadRequestException('Stock ID is required');
    }

    const numLimit = Number(limit);
    const numOffset = Number(offset);

    const conditions = [sql`stock_id = ${stockId}`];
    if (sessionId) {
      conditions.push(sql`session_id = ${sessionId}`);
    }
    if (username) {
      conditions.push(sql`LOWER(user_id) = LOWER(${username})`);
    }
    const whereClause = sql.join(conditions, sql` AND `);

    const [rows, countResult] = await Promise.all([
      this.queryEngine.executeSql<ChatroomAiChatInteractions>`
        SELECT * FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_CHATROOM_AI_CHAT_INTERACTIONS)}
        WHERE ${whereClause}
        ORDER BY message_time DESC
        LIMIT ${numLimit} OFFSET ${numOffset}
      `,
      this.queryEngine.executeSql<{ count: string }>`
        SELECT COUNT(*) as count FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_CHATROOM_AI_CHAT_INTERACTIONS)}
        WHERE ${whereClause}
      `,
    ]);

    const total = parseInt(countResult.rows[0]?.count || '0', 10);
    const page = Math.floor(numOffset / numLimit) + 1;
    const hasNextPage = numOffset + numLimit < total;

    return {
      data: rows.rows,
      total,
      page,
      limit: numLimit,
      hasNextPage,
    };
  }

  async getChatroomStocksNewsChat(
    stockId: number,
    limit = 250,
    offset = 0,
    startDate?: string,
    endDate?: string
  ): Promise<PaginatedResponse<ChatroomStocksNewsChat>> {
    if (!stockId) {
      throw new BadRequestException('Stock ID is required');
    }

    // Comments are sourced exclusively from the external chatroom API
    // (filtered-sentiment) — the only endpoint that exposes the message list.
    // Default to a 60-day window when no explicit range is supplied.
    const end = endDate ? new Date(endDate) : new Date();
    const start = startDate
      ? new Date(startDate)
      : new Date(new Date(end).setDate(end.getDate() - 60));
    const dates = this.buildDateArray(start, end);

    const filtered = await this.getFilteredSentiment(
      stockId,
      dates,
      undefined, // no filters => full feed
      true, // include_messages
      false // include_keyword_samples not needed for the comment list
    );

    const allMessages: ChatroomStocksNewsChat[] = [];
    const dateResults: any[] = filtered?.date_results ?? [];
    for (const result of dateResults) {
      const messages: any[] = result?.messages ?? [];
      for (const msg of messages) {
        allMessages.push({
          message_id: msg.message_id,
          stock_id: stockId,
          username: msg.message_author ?? null,
          message_text:
            typeof msg.message_text === 'string'
              ? msg.message_text
              : JSON.stringify(msg.message_text ?? ''),
          message_time: msg.analyzed_at,
          source: msg.source_name ?? null,
          likes_count: msg.count_likes ?? 0,
          dislikes_count: msg.count_dislikes ?? 0,
        } as ChatroomStocksNewsChat);
      }
    }

    // Newest first
    allMessages.sort(
      (a, b) =>
        new Date(b.message_time ?? 0).getTime() -
        new Date(a.message_time ?? 0).getTime()
    );

    const total = allMessages.length;
    const numLimit = Number(limit);
    const numOffset = Number(offset);
    const paged = allMessages.slice(numOffset, numOffset + numLimit);
    const page = Math.floor(numOffset / numLimit) + 1;
    const hasNextPage = numOffset + numLimit < total;

    return {
      data: paged,
      total,
      page,
      limit: numLimit,
      hasNextPage,
    };
  }

  /** Build an inclusive array of yyyy-MM-dd date strings between two dates. */
  private buildDateArray(start: Date, end: Date): string[] {
    const dates: string[] = [];
    const cursor = new Date(
      Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate())
    );
    const last = new Date(
      Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate())
    );
    while (cursor <= last) {
      dates.push(cursor.toISOString().slice(0, 10));
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }
    return dates;
  }

  async getChatroomStocksChatSentiments(
    stockId: number,
    startDate?: string,
    endDate?: string
  ): Promise<ChatroomStocksChatSentiments[]> {
    if (!stockId) {
      throw new BadRequestException('Stock ID is required');
    }

    const conditions = [sql`stock_id = ${stockId}`];

    if (startDate) {
      conditions.push(sql`analyzed_at >= ${startDate}::timestamp`);
    }

    if (endDate) {
      conditions.push(sql`analyzed_at <= ${endDate}::timestamp`);
    }

    // Default to last 60 days if no date filters are provided
    if (!startDate && !endDate) {
      conditions.push(sql`analyzed_at >= CURRENT_DATE - INTERVAL '60 days'`);
    }

    const whereClause = sql.join(conditions, sql` AND `);

    const chatSentiments = await this.queryEngine
      .executeSql<ChatroomStocksChatSentiments>`SELECT * FROM ${sql.raw(
        'semantic_db.vw_chatroom_stocks_chat_sentiments'
      )} 
      WHERE ${whereClause} 
      ORDER BY analyzed_at DESC`;

    return chatSentiments.rows;
  }

  async getStocksSentimentLatest(stockId: number): Promise<StocksSentimentLatest[]> {
    if (!stockId) {
      throw new BadRequestException('Stock ID is required');
    }

    const sentimentLatest = await this.queryEngine
      .executeSql<StocksSentimentLatest>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_SENTIMENT_LATEST
      )} WHERE stock_id = ${stockId}`;

    return sentimentLatest.rows;
  }

  async getFilteredSentiment(
    stockId: number,
    dates: string[],
    filters?: any,
    includeMessages?: boolean,
    includeKeywordSamples?: boolean
  ): Promise<any> {

    const baseUrl = process.env.CHATROOM_API_BASE_URL;
    if (!baseUrl) {
      throw new Error('CHATROOM_API_BASE_URL is not defined');
    }

    const url = `${baseUrl}/sentiment/filtered-sentiment`;

    // Per-day Redis cache. Historical days are immutable, so once computed they
    // are served instantly to every subsequent viewer/reload; only "today"
    // (and yesterday) is recomputed. We only cache the UNFILTERED variant (what
    // the UI now uses) to keep the key space small; any filtered/legacy call
    // bypasses the cache and hits the external API directly.
    //
    // The `wordcloud` is a whole-range aggregate that cannot be reconstructed
    // from the per-day cache (the merged response would return an empty cloud),
    // so requests that ask for keyword samples MUST bypass the cache and be
    // returned untouched — otherwise the word cloud is empty for the default
    // (unfiltered "All") view and only appears once a filter is applied.
    const hasFilters =
      filters &&
      typeof filters === 'object' &&
      Object.values(filters).some((v) =>
        Array.isArray(v) ? v.length > 0 : Boolean(v)
      );
    const cacheable =
      !hasFilters &&
      !includeKeywordSamples &&
      Array.isArray(dates) &&
      dates.length > 0;

    const m = includeMessages ? 1 : 0;
    const k = includeKeywordSamples ? 1 : 0;
    const keyFor = (d: string) => `fs:${stockId}:${d}:m${m}:k${k}`;

    const dayResults = new Map<string, any>();
    let missing: string[] = Array.isArray(dates) ? [...dates] : [];

    if (cacheable) {
      try {
        const cached = await this.redis.mget(...dates.map(keyFor));
        missing = [];
        dates.forEach((d, i) => {
          const raw = cached[i];
          if (raw) {
            try {
              dayResults.set(d, JSON.parse(raw));
            } catch {
              missing.push(d);
            }
          } else {
            missing.push(d);
          }
        });
      } catch {
        // Redis unavailable -> treat everything as missing (graceful fallback).
        missing = [...dates];
      }
    }

    if (missing.length > 0) {
      const startTime = Date.now();
      this.logger.debug(
        `ExternalAPI request: filtered-sentiment (stockId=${stockId}, requested=${dates.length}, fetch=${missing.length}, cacheHit=${dates.length - missing.length})`
      );
      try {
        const response = await this.httpService.axiosRef.post(
          url,
          {
            stock_id: String(stockId),
            dates: missing,
            filters: filters,
            include_messages: includeMessages,
            include_keyword_samples: includeKeywordSamples,
          },
          { timeout: 300000 } // 5 minutes timeout
        );

        this.logger.debug(
          `ExternalAPI success: filtered-sentiment (durationMs=${Date.now() - startTime})`
        );

        // Non-cacheable (filtered/legacy) requests are returned untouched.
        if (!cacheable) {
          return response.data;
        }

        const fresh: any[] = Array.isArray(response.data?.date_results)
          ? response.data.date_results
          : [];
        const freshByDate = new Map<string, any>(
          fresh.map((r: any) => [r.date, r])
        );

        const yesterdayStr = new Date(Date.now() - 86400000)
          .toISOString()
          .slice(0, 10);

        const pipe = this.redis.pipeline();
        missing.forEach((d) => {
          // Fill gaps for empty days so we don't re-query them next time.
          const dayResult = freshByDate.get(d) ?? {
            date: d,
            total_messages: 0,
            avg_sentiment_score: null,
            sentiment_label: 'neutral',
            strong_positive_count: 0,
            positive_count: 0,
            neutral_count: 0,
            negative_count: 0,
            strong_negative_count: 0,
            total_likes: 0,
            total_dislikes: 0,
            messages: [],
          };
          dayResults.set(d, dayResult);
          // Recent days may still receive new messages -> short TTL; older days
          // are immutable -> long TTL.
          const ttl = d >= yesterdayStr ? 300 : 86400;
          pipe.set(keyFor(d), JSON.stringify(dayResult), 'EX', ttl);
        });
        pipe.exec().catch(() => undefined);
      } catch (error: any) {
        this.logger.error(
          `ExternalAPI error: filtered-sentiment (status=${error?.response?.status ?? 'n/a'}, durationMs=${Date.now() - startTime})`,
          error?.stack
        );
        throw error;
      }
    }

    // Compose the response in the requested date order from cached + fresh days.
    const mergedDateResults = dates
      .map((d) => dayResults.get(d))
      .filter(Boolean);
    const totalMessages = mergedDateResults.reduce(
      (sum, r) => sum + (r.total_messages || 0),
      0
    );
    const overallAvg =
      totalMessages > 0
        ? mergedDateResults.reduce(
            (sum, r) => sum + (r.avg_sentiment_score || 0) * (r.total_messages || 0),
            0
          ) / totalMessages
        : 0;

    return {
      success: true,
      stock_id: String(stockId),
      ticker: '',
      company_name: '',
      filters_applied: filters || {},
      date_results: mergedDateResults,
      total_dates: mergedDateResults.length,
      total_messages: totalMessages,
      overall_avg_sentiment: overallAvg,
      overall_sentiment_label: '',
      overall_weighted_sentiment: 0,
      overall_weighted_label: '',
      wordcloud: [],
    };
  }

  async getStockMetadata(stockId: number): Promise<any> {
    const baseUrl = process.env.CHATROOM_API_BASE_URL;
    if (!baseUrl) {
      throw new Error('CHATROOM_API_BASE_URL is not defined');
    }

    const url = `${baseUrl}/sentiment/stock-metadata/metadata`;
    this.logger.debug(`ExternalAPI request: stock-metadata (stockId=${stockId})`);

    try {
      const response = await this.httpService.axiosRef.post(
        url,
        {
          stock_id: String(stockId),
        }
      );

      return response.data;
    } catch (error: any) {
      this.logger.error(
        `ExternalAPI error: stock-metadata (status=${error?.response?.status ?? 'n/a'})`,
        error?.stack
      );
      throw error;
    }
  }

  async searchStockComments(stockId: number, text: string, topK = 20): Promise<any> {
    const baseUrl = process.env.CHATROOM_API_BASE_URL;
    if (!baseUrl) {
      throw new Error('CHATROOM_API_BASE_URL is not defined');
    }

    const url = `${baseUrl}/stock-comments/search`;
    this.logger.debug(
      `ExternalAPI request: stock-comments search (stockId=${stockId}, textLength=${text?.length ?? 0})`
    );

    const startTime = Date.now();
    try {
      const response = await this.httpService.axiosRef.post(
        url,
        {
          stock_id: stockId,
          text: text,
          top_k: topK
        },
        { timeout: 300000 } // 5 minutes timeout
      );
      const duration = Date.now() - startTime;
      this.logger.debug(
        `ExternalAPI success: stock-comments search (durationMs=${duration})`
      );
      return response.data;
    } catch (error: any) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `ExternalAPI error: stock-comments search (status=${error?.response?.status ?? 'n/a'}, durationMs=${duration})`,
        error?.stack
      );
      throw error;
    }
  }



  async downloadStockCommentsCsv(filename: string): Promise<any> {
    const baseUrl = process.env.CHATROOM_API_BASE_URL;
    if (!baseUrl) {
      throw new Error('CHATROOM_API_BASE_URL is not defined');
    }

    // Sanitize filename to prevent directory traversal
    const safeFilename = filename.replace(/[^a-zA-Z0-9._-]/g, '');
    const url = `${baseUrl}/stock-comments/download/${safeFilename}`;
    this.logger.debug(`ExternalAPI request: stock-comments download (file=${safeFilename})`);

    try {
      // We need to return the stream or blob depending on how the controller handles it.
      // For simplicity, we'll fetch it as arraybuffer and return, letting controller handle headers.
      // Ideally, stream is better for large files.
      // Keeping it simple as per download/csv pattern.
      const response = await this.httpService.axiosRef.get(
        url,
        {
          responseType: 'arraybuffer'
        }
      );
      return response;
    } catch (error: any) {
      this.logger.error(
        `ExternalAPI error: stock-comments download (status=${error?.response?.status ?? 'n/a'})`,
        error?.stack
      );
      throw error;
    }
  }

  async deleteChatroomAiChatInteraction(sessionId: string): Promise<void> {
    await this.queryEngine.executeSql`
      DELETE FROM ${sql.raw(TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].CHATROOM_AI_CHAT_INTERACTIONS)} 
      WHERE session_id = ${sessionId}
    `;
  }
}
