import { BadRequestException, Injectable } from '@nestjs/common';
import {
  StocksChatroomFilters,
  StocksSentimentAnalysis,
  StocksPriceDataHistory,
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
      .executeSql<StocksSentimentAnalysis>`SELECT 
        analysis_id,
        stock_id, 
        sentiment_score, 
        sentiment_label, 
        analysis_description, 
        analyzed_by, 
        analyzed_at 
      FROM ${sql.raw(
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

    // Get data for last 90 days with all columns
    const priceData = await this.queryEngine
      .executeSql<StocksPriceDataHistory>`SELECT 
        market_data_id,
        stock_id, 
        local_currency,
        price_local_curr,
        price_usd,
        opening_price_local_curr,
        opening_price_usd,
        closing_price_local_curr,
        closing_price_usd,
        day_price_change_local_curr,
        day_price_change_usd,
        day_price_change_pct,
        volume,
        volume_30d,
        market_cap_local_curr,
        market_cap_usd,
        captured_at
      FROM ${sql.raw(
        VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_STOCKS_PRICE_DATA_HISTORY
      )} 
      WHERE captured_at >= CURRENT_DATE - INTERVAL '90 days'
      AND stock_id = ${stockId} 
      ORDER BY captured_at`;

    return priceData.rows;
  }
}

