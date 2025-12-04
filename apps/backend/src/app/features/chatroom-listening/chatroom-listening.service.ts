import { BadRequestException, Injectable } from '@nestjs/common';
import {
  StocksChatroomFilters,
  StocksSentimentAnalysis,
  StocksPriceDataHistory,
  StocksWordCloudMetrics,
  ChatroomStocksAlerts,
  ChatroomAiChatInteractions,
  ChatroomStocksNewsChat,
} from '@ef-workspace/shared-utility';
import { SCHEMA_NAMES, VIEW_NAMES } from '../../common/database/constants';
import { QueryEngine } from '../../common/query-engine';
import { sql } from 'drizzle-orm';

@Injectable()
export class ChatroomListeningService {
  constructor(private readonly queryEngine: QueryEngine) {}

  async getStocksChatroomFilters(): Promise<StocksChatroomFilters[]> {
    const filters = await this.queryEngine
      .executeSql<StocksChatroomFilters>`SELECT * FROM ${sql.raw(
      VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_CHATROOM_FILTERS
    )}`;

    return filters.rows;
  }

  async getStocksSentimentAnalysis(
    stockId: number
  ): Promise<StocksSentimentAnalysis[]> {
    if (!stockId) {
      throw new BadRequestException('Stock ID is required');
    }

    const sentimentAnalysis = await this.queryEngine
      .executeSql<StocksSentimentAnalysis>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_SENTIMENT_ANALYSIS
      )} 
      WHERE stock_id = ${stockId} 
      ORDER BY analyzed_at`;

    return sentimentAnalysis.rows;
  }

  async getStocksPriceDataHistory(
    stockId: number
  ): Promise<StocksPriceDataHistory[]> {
    if (!stockId) {
      throw new BadRequestException('Stock ID is required');
    }

    // Get data for last 90 days
    const priceData = await this.queryEngine
      .executeSql<StocksPriceDataHistory>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_PRICE_DATA_HISTORY
      )} 
      WHERE captured_at >= CURRENT_DATE - INTERVAL '90 days'
      AND stock_id = ${stockId} 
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
    stockId: number
  ): Promise<ChatroomStocksAlerts[]> {
    if (!stockId) {
      throw new BadRequestException('Stock ID is required');
    }

    const alerts = await this.queryEngine
      .executeSql<ChatroomStocksAlerts>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_CHATROOM_STOCKS_NEWS_ALERTS
      )} 
      WHERE stock_id = ${stockId} 
      ORDER BY alert_date DESC, created_at DESC`;

    return alerts.rows;
  }

  async getChatroomAiChatInteractions(
    stockId: number
  ): Promise<ChatroomAiChatInteractions[]> {
    if (!stockId) {
      throw new BadRequestException('Stock ID is required');
    }

    const chatInteractions = await this.queryEngine
      .executeSql<ChatroomAiChatInteractions>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_CHATROOM_AI_CHAT_INTERACTIONS
      )} 
      WHERE stock_id = ${stockId} 
      ORDER BY message_time DESC`;

    return chatInteractions.rows;
  }

  async getChatroomStocksNewsChat(
    stockId: number
  ): Promise<ChatroomStocksNewsChat[]> {
    if (!stockId) {
      throw new BadRequestException('Stock ID is required');
    }

    const newsChat = await this.queryEngine
      .executeSql<ChatroomStocksNewsChat>`SELECT * FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_CHATROOM_STOCKS_NEWS_CHAT
      )} 
      WHERE stock_id = ${stockId} 
      ORDER BY message_time DESC`;

    return newsChat.rows;
  }
}

