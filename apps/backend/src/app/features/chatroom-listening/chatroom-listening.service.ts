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

    // Build WHERE conditions dynamically
    const conditions: string[] = [`stock_id = ${stockId}`];

    if (startDate) {
      conditions.push(`analyzed_at >= TIMESTAMP '${startDate}'`);
    }

    if (endDate) {
      conditions.push(`analyzed_at <= TIMESTAMP '${endDate}'`);
    }

    if (sentimentLabel && sentimentLabel !== 'all') {
      conditions.push(`sentiment_label = '${sentimentLabel}'`);
    }

    const whereClause = conditions.join(' AND ');

    const sentimentAnalysis = await this.queryEngine
      .executeSql<StocksSentimentAnalysis>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_SENTIMENT_ANALYSIS
      )} 
      WHERE ${sql.raw(whereClause)} 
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

    // Build WHERE conditions dynamically
    const conditions: string[] = [`stock_id = ${stockId}`];

    if (startDate) {
      conditions.push(`captured_at >= TIMESTAMP '${startDate}'`);
    }

    if (endDate) {
      conditions.push(`captured_at <= TIMESTAMP '${endDate}'`);
    }

    // If no date filters provided, default to last 60 days for performance optimization
    if (!startDate && !endDate) {
      conditions.push(
        `captured_at >= CURRENT_DATE - INTERVAL '180 days'`
      );
    }

    const whereClause = conditions.join(' AND ');

    const priceData = await this.queryEngine
      .executeSql<StocksPriceDataHistory>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_PRICE_DATA_HISTORY
      )} 
      WHERE ${sql.raw(whereClause)} 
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

    // Default to 'CHATROOM' and 'NEWS' if no types specified
    let typesToFilter: string[] = ['CHATROOM', 'NEWS'];
    if (alertTypes && Array.isArray(alertTypes) && alertTypes.length > 0) {
      typesToFilter = alertTypes;
    }

    console.log(`[ChatroomListening] Filtering alerts startDate: ${startDate}, endDate: ${endDate}, inputTypes: ${JSON.stringify(alertTypes)}, finalTypes: ${typesToFilter.join(', ')}`);

    // Build WHERE conditions dynamically
    const conditions = [sql`stock_id = ${stockId}`];

    // Handle View-Specific Logic
    // If user wants 'NEWS', we exclude 'Top Influencer' items which are technically news but conceptually alerts
    // If user wants 'CHATROOM' (Alerts), we include 'Top Influencer' items

    if (typesToFilter.length === 1 && typesToFilter.includes('NEWS')) {
      // View: News Only -> Clean News (No Top Influencer)
      conditions.push(sql`alert_type = 'NEWS' AND description NOT LIKE 'Top Influencer%'`);
    } else if (typesToFilter.length === 1 && typesToFilter.includes('CHATROOM')) {
      // View: Alerts Only -> Chatroom Alerts + Top Influencer News
      conditions.push(sql`(alert_type = 'CHATROOM' OR (alert_type = 'NEWS' AND description LIKE 'Top Influencer%'))`);
    } else {
      // View: All (or mixed) -> Just regular filtering
      // Safely construct IN clause
      const inValues = typesToFilter.map(t => `'${t.replace(/'/g, "''")}'`).join(', ');
      conditions.push(sql`alert_type IN (${sql.raw(inValues)})`);
    }

    if (startDate) {
      console.log(`[ChatroomListening] Filtering alerts startDate: ${startDate}`);
      conditions.push(sql`alert_date >= ${startDate}::timestamp`);
    }

    if (endDate) {
      console.log(`[ChatroomListening] Filtering alerts endDate: ${endDate}`);
      conditions.push(sql`alert_date <= ${endDate}::timestamp`);
    }

    const whereClause = sql.join(conditions, sql` AND `);

    const [rows, countResult] = await Promise.all([
      this.queryEngine.executeSql<ChatroomStocksAlerts>`
        SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_STOCKS_MARKET_ALERTS
      )} 
        WHERE ${whereClause}
        ORDER BY alert_date DESC, created_at DESC
        LIMIT ${limit} OFFSET ${offset}
      `,
      this.queryEngine.executeSql<{ count: string }>`
        SELECT COUNT(*) as count FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_PORTFOLIO_STOCKS_MARKET_ALERTS
      )} 
        WHERE ${whereClause}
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
      conditions.push(sql`user_id = ${username}`);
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

    // Build WHERE conditions dynamically
    const conditions: string[] = [`stock_id = ${stockId}`];

    if (startDate) {
      conditions.push(`analyzed_at >= TIMESTAMP '${startDate}'`);
    }

    if (endDate) {
      conditions.push(`analyzed_at <= TIMESTAMP '${endDate}'`);
    }

    // Default to last 60 days if no date filters are provided
    if (!startDate && !endDate) {
      conditions.push(`analyzed_at >= CURRENT_DATE - INTERVAL '60 days'`);
    }

    const whereClause = conditions.join(' AND ');

    const chatSentiments = await this.queryEngine
      .executeSql<ChatroomStocksChatSentiments>`SELECT * FROM ${sql.raw(
        'semantic_db.vw_chatroom_stocks_chat_sentiments'
      )} 
      WHERE ${sql.raw(whereClause)} 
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

  async searchStockCommentsV2(filename: string): Promise<any> {
    const baseUrl = process.env.CHATROOM_API_BASE_URL;
    if (!baseUrl) {
      console.error('CHATROOM_API_BASE_URL is not defined');
      throw new Error('CHATROOM_API_BASE_URL is not defined');
    }

    const url = `${baseUrl}/stock-comments/search-v2`;

    const startTime = Date.now();
    try {
      const response = await this.httpService.axiosRef.post(
        url,
        {
          filename: filename
        },
        {
          timeout: 300000,
          headers: {
            'ngrok-skip-browser-warning': 'true'
          }
        }
      );
      return response.data;
    } catch (error: any) {
      const duration = Date.now() - startTime;
      console.error('[ExternalAPI] Error in searchStockCommentsV2:', {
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

