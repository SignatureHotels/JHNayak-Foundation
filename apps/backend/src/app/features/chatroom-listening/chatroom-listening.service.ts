import { BadRequestException, Injectable } from '@nestjs/common';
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

import { HttpService } from '@nestjs/axios';

@Injectable()
export class ChatroomListeningService {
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

    const conditions = [sql`stock_id = ${stockId}`];

    if (startDate) {
      conditions.push(sql`captured_at >= ${startDate}::timestamp`);
    }

    if (endDate) {
      conditions.push(sql`captured_at <= ${endDate}::timestamp`);
    }

    // If no date filters provided, default to last 60 days for performance optimization
    if (!startDate && !endDate) {
      conditions.push(
        sql`captured_at >= CURRENT_DATE - INTERVAL '180 days'`
      );
    }

    const whereClause = sql.join(conditions, sql` AND `);

    const priceData = await this.queryEngine
      .executeSql<StocksPriceDataHistory>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_PRICE_DATA_HISTORY
      )} 
      WHERE ${whereClause} 
      ORDER BY captured_at`;

    return priceData.rows;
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

  async getChatroomStocksAlerts(
    stockId: number,
    limit = 250,
    offset = 0,
    startDate?: string,
    endDate?: string,
    alertTypes?: string[]
  ): Promise<PaginatedResponse<ChatroomStocksAlerts>> {
    if (!stockId) {
      throw new BadRequestException('Stock ID is required');
    }

    // Default to 'CHATROOM', 'NEWS', and 'COMPANY_ANNOUNCEMENT' if no types specified
    let typesToFilter: string[] = ['CHATROOM', 'NEWS', 'COMPANY_ANNOUNCEMENT'];
    if (alertTypes && Array.isArray(alertTypes) && alertTypes.length > 0) {
      typesToFilter = alertTypes;
    }

    console.log(`[ChatroomListening] Filtering alerts startDate: ${startDate}, endDate: ${endDate}, inputTypes: ${JSON.stringify(alertTypes)}, finalTypes: ${typesToFilter.join(', ')}`);

    // We will build two separate queries and combined them with UNION ALL
    const queries: any[] = [];

    // --- 1. News Query (from vw_portfolio_stocks_market_news) ---
    // Only if 'NEWS' is requested (Standard News)
    if (typesToFilter.includes('NEWS')) {
      const newsConditions = [sql`stock_id = ${stockId}`];

      if (startDate) {
        newsConditions.push(sql`published_date >= ${startDate}::timestamp`);
      }
      if (endDate) {
        newsConditions.push(sql`published_date <= ${endDate}::timestamp`);
      }

      const newsWhere = sql.join(newsConditions, sql` AND `);

      const newsQuery = sql`
        SELECT * FROM (
          SELECT DISTINCT ON (news_id)
            portfolio_id,
            news_id as alert_id,
            stock_id,
            stock_symbol,
            'NEWS' as alert_type, -- Hardcoded as NEWS
            headline as description, -- Map headline to description
            source,
            published_date as alert_date, -- Map published_date to alert_date
            'Medium' as severity, -- Default
            url,
            'Active' as status, -- Default
            created_at
          FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_STOCKS_MARKET_NEWS)}
          WHERE ${newsWhere}
          ORDER BY news_id, published_date DESC
        ) as sub_news
      `;
      queries.push(newsQuery);
    }

    // --- 2. Alerts Query (from vw_portfolio_stocks_market_alerts) ---
    // Includes CHATROOM alerts, COMPANY_ANN, and Influencer News
    const alertSourceTypes = typesToFilter.filter(t => t !== 'NEWS' || (t === 'NEWS' && typesToFilter.length === 1));
    // Note: If user ONLY selected NEWS, we use the news query above. 
    // If they selected ALL or specific types from market_alerts, we use this query.

    const marketAlertsRequested = typesToFilter.some(t => t === 'CHATROOM' || t === 'COMPANY_ANNOUNCEMENT' || t === 'NEWS');

    if (marketAlertsRequested) {
      const alertsConditions = [sql`stock_id = ${stockId}`];

      // Build OR condition for types
      const typeOrConditions = [];
      if (typesToFilter.includes('CHATROOM')) {
        typeOrConditions.push(sql`alert_type = 'CHATROOM'`);
      }
      if (typesToFilter.includes('COMPANY_ANNOUNCEMENT')) {
        typeOrConditions.push(sql`alert_type = 'COMPANY_ANNOUNCEMENT'`);
      }
      if (typesToFilter.includes('NEWS')) {
        // Specifically for influencer news in the alerts table
        typeOrConditions.push(sql`(alert_type = 'NEWS' AND description LIKE 'Top Influencer%')`);
      }

      if (typeOrConditions.length > 0) {
        alertsConditions.push(sql`(${sql.join(typeOrConditions, sql` OR `)})`);
      }

      if (startDate) {
        alertsConditions.push(sql`alert_date >= ${startDate}::timestamp`);
      }
      if (endDate) {
        alertsConditions.push(sql`alert_date <= ${endDate}::timestamp`);
      }

      const alertsWhere = sql.join(alertsConditions, sql` AND `);

      const alertsQuery = sql`
        SELECT * FROM (
          SELECT DISTINCT ON (alert_id)
            portfolio_id,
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
          FROM ${sql.raw(VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_STOCKS_MARKET_ALERTS)}
          WHERE ${alertsWhere}
          ORDER BY alert_id, alert_date DESC
        ) as sub_alerts
      `;
      queries.push(alertsQuery);
    }

    if (queries.length === 0) {
      return {
        data: [],
        total: 0,
        page: 1,
        limit: Number(limit),
        hasNextPage: false,
      };
    }

    // Combine queries with UNION ALL
    const combinedQuery = queries.length > 1
      ? sql`(${queries[0]}) UNION ALL (${queries[1]})`
      : queries[0];

    // Final Query with Order, Limit, Offset
    const finalQuery = sql`
      SELECT * FROM (${combinedQuery}) as combined_results
      ORDER BY alert_date DESC, created_at DESC
      LIMIT ${limit} OFFSET ${offset}
    `;

    // Count Query
    const countQuery = sql`
      SELECT COUNT(*) as count FROM (${combinedQuery}) as combined_results
    `;

    const [rows, countResult] = await Promise.all([
      this.queryEngine.executeSql<ChatroomStocksAlerts>`${finalQuery}`,
      this.queryEngine.executeSql<{ count: string }>`${countQuery}`,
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

  // --- Caching Logic ---
  private cache = new Map<string, { data: any; timestamp: number }>();
  private CACHE_TTL = 5 * 60 * 1000; // 5 minutes

  private getCacheKey(prefix: string, ...args: any[]): string {
    return `${prefix}:${JSON.stringify(args)}`;
  }

  private getFromCache(key: string): any | null {
    const cached = this.cache.get(key);
    if (!cached) return null;

    if (Date.now() - cached.timestamp > this.CACHE_TTL) {
      this.cache.delete(key);
      return null;
    }

    return cached.data;
  }

  private setCache(key: string, data: any): void {
    // Basic cleanup if cache gets too large (prevent memory leaks)
    if (this.cache.size > 1000) {
      this.cache.clear();
    }
    this.cache.set(key, { data, timestamp: Date.now() });
  }

  async getFilteredSentiment(
    stockId: number,
    dates: string[],
    filters?: any,
    includeMessages?: boolean,
    includeKeywordSamples?: boolean
  ): Promise<any> {

    // Sort dates to ensure cache key consistency
    const sortedDates = [...dates].sort();
    const cacheKey = this.getCacheKey('filtered-sentiment', stockId, sortedDates, filters, includeMessages, includeKeywordSamples);

    const cachedData = this.getFromCache(cacheKey);
    if (cachedData) {
      console.log(`[CACHE HIT] getFilteredSentiment for stock ${stockId}`);
      return cachedData;
    }

    const baseUrl = process.env.CHATROOM_API_BASE_URL;
    if (!baseUrl) {
      console.error('CHATROOM_API_BASE_URL is not defined');
      throw new Error('CHATROOM_API_BASE_URL is not defined');
    }

    const url = `${baseUrl}/sentiment/filtered-sentiment`;
    console.log(`[ExternalAPI] Requesting: ${url}`, { stockId, datesCount: dates.length });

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
      console.log(`[ExternalAPI] Result: Success | Duration: ${duration}ms | URL: ${url}`);

      const data = response.data;
      this.setCache(cacheKey, data);
      return data;

    } catch (error: any) {
      const duration = Date.now() - startTime;
      console.error('[ExternalAPI] Error in getFilteredSentiment:', {
        message: error.message,
        status: error.response?.status,
        duration: `${duration}ms`,
        data: JSON.stringify(error.response?.data),
        url: url
      });
      throw error;
    }
  }

  async getStockMetadata(stockId: number): Promise<any> {
    const cacheKey = this.getCacheKey('stock-metadata', stockId);
    const cachedData = this.getFromCache(cacheKey);
    if (cachedData) {
      console.log(`[CACHE HIT] getStockMetadata for stock ${stockId}`);
      return cachedData;
    }

    const baseUrl = process.env.CHATROOM_API_BASE_URL;
    if (!baseUrl) {
      console.error('CHATROOM_API_BASE_URL is not defined');
      throw new Error('CHATROOM_API_BASE_URL is not defined');
    }

    const url = `${baseUrl}/sentiment/stock-metadata/metadata`;
    console.log(`[ExternalAPI] Requesting: ${url}`, { stockId });

    try {
      const response = await this.httpService.axiosRef.post(
        url,
        {
          stock_id: String(stockId),
        }
      );

      const data = response.data;
      this.setCache(cacheKey, data);
      return data;
    } catch (error: any) {
      console.error('[ExternalAPI] Error in getStockMetadata:', {
        message: error.message,
        status: error.response?.status,
        data: JSON.stringify(error.response?.data),
        url: url
      });
      throw error;
    }
  }

  async searchStockComments(stockId: number, text: string, topK: number = 20): Promise<any> {
    const baseUrl = process.env.CHATROOM_API_BASE_URL;
    if (!baseUrl) {
      console.error('CHATROOM_API_BASE_URL is not defined');
      throw new Error('CHATROOM_API_BASE_URL is not defined');
    }

    const url = `${baseUrl}/stock-comments/search`;
    console.log(`[ExternalAPI] Requesting: ${url}`, { stockId, textLength: text?.length });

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
      console.log(`[ExternalAPI] searchStockComments completed in ${duration}ms`);
      return response.data;
    } catch (error: any) {
      const duration = Date.now() - startTime;
      console.error('[ExternalAPI] Error in searchStockComments:', {
        message: error.message,
        status: error.response?.status,
        duration: `${duration}ms`,
        data: JSON.stringify(error.response?.data),
        url: url
      });
      throw error;
    }
  }



  async downloadStockCommentsCsv(filename: string): Promise<any> {
    const baseUrl = process.env.CHATROOM_API_BASE_URL;
    if (!baseUrl) {
      console.error('CHATROOM_API_BASE_URL is not defined');
      throw new Error('CHATROOM_API_BASE_URL is not defined');
    }

    // Sanitize filename to prevent directory traversal
    const safeFilename = filename.replace(/[^a-zA-Z0-9._-]/g, '');
    const url = `${baseUrl}/stock-comments/download/${safeFilename}`;
    console.log(`[ExternalAPI] Requesting: ${url}`);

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
      console.error('[ExternalAPI] Error in downloadStockCommentsCsv:', {
        message: error.message,
        status: error.response?.status,
        data: JSON.stringify(error.response?.data),
        url: url
      });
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

