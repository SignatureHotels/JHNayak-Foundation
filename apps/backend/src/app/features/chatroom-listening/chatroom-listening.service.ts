import { BadRequestException, Injectable, Logger } from '@nestjs/common';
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
    private readonly httpService: HttpService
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
    offset = 0
  ): Promise<PaginatedResponse<ChatroomStocksNewsChat>> {
    if (!stockId) {
      throw new BadRequestException('Stock ID is required');
    }

    const [rows, countResult] = await Promise.all([
      this.queryEngine.executeSql<ChatroomStocksNewsChat>`
        SELECT 
          message_id, 
          stock_id, 
          username, 
          message_text, 
          message_time, 
          source, 
          likes_count, 
          dislikes_count 
        FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_CHATROOM_STOCKS_NEWS_CHAT
      )} 
        WHERE stock_id = ${stockId} 
        ORDER BY message_time DESC
        LIMIT ${limit} OFFSET ${offset}
      `,
      this.queryEngine.executeSql<{ count: string }>`
        SELECT COUNT(*) as count FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_CHATROOM_STOCKS_NEWS_CHAT
      )} 
        WHERE stock_id = ${stockId}
      `,
    ]);

    const total = parseInt(countResult.rows[0]?.count || '0', 10);
    const numLimit = Number(limit);
    const numOffset = Number(offset);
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
    this.logger.debug(
      `ExternalAPI request: filtered-sentiment (stockId=${stockId}, datesCount=${dates.length})`
    );

    const startTime = Date.now();
    try {
      const response = await this.httpService.axiosRef.post(
        url,
        {
          stock_id: String(stockId),
          dates: dates,
          filters: filters,
          include_messages: includeMessages,
          include_keyword_samples: includeKeywordSamples,
        },
        { timeout: 300000 } // 5 minutes timeout
      );

      const duration = Date.now() - startTime;
      this.logger.debug(
        `ExternalAPI success: filtered-sentiment (durationMs=${duration})`
      );

      return response.data;

    } catch (error: any) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `ExternalAPI error: filtered-sentiment (status=${error?.response?.status ?? 'n/a'}, durationMs=${duration})`,
        error?.stack
      );
      throw error;
    }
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
