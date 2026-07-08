import { Controller, Get, Post, Body, Param, Query, Res, Delete } from '@nestjs/common';
import type { Response } from 'express';
import { ChatroomListeningService } from './chatroom-listening.service';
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

@Controller('chatroom-listening')
export class ChatroomListeningController {
  constructor(
    private readonly chatroomListeningService: ChatroomListeningService
  ) { }

  @Post('external/filtered-sentiment')
  async getFilteredSentiment(
    @Body() body: {
      stock_id: number;
      dates: string[];
      filters?: any;
      include_messages?: boolean;
      include_keyword_samples?: boolean;
    }
  ): Promise<any> {
    return this.chatroomListeningService.getFilteredSentiment(
      body.stock_id,
      body.dates,
      body.filters,
      body.include_messages,
      body.include_keyword_samples
    );
  }

  @Get('external/metadata/:stockId')
  async getStockMetadata(@Param('stockId') stockId: number): Promise<any> {
    return this.chatroomListeningService.getStockMetadata(stockId);
  }

  @Get('filters')
  async getStocksChatroomFilters(): Promise<StocksChatroomFilters[]> {
    return this.chatroomListeningService.getStocksChatroomFilters();
  }

  @Get('sentiment-analysis/:stockId')
  async getStocksSentimentAnalysis(
    @Param('stockId') stockId: number,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('sentimentLabel') sentimentLabel?: string
  ): Promise<StocksSentimentAnalysis[]> {
    return this.chatroomListeningService.getStocksSentimentAnalysis(
      stockId,
      startDate,
      endDate,
      sentimentLabel
    );
  }

  @Get('price-data-history/:stockId')
  async getStocksPriceDataHistory(
    @Param('stockId') stockId: number,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string
  ): Promise<StocksPriceDataHistory[]> {
    return this.chatroomListeningService.getStocksPriceDataHistory(
      stockId,
      startDate,
      endDate
    );
  }

  @Get('word-cloud-metrics/:stockId')
  async getStocksWordCloudMetrics(
    @Param('stockId') stockId: number
  ): Promise<StocksWordCloudMetrics[]> {
    return this.chatroomListeningService.getStocksWordCloudMetrics(stockId);
  }

  @Get('stocks-alerts/:stockId')
  async getChatroomStocksAlerts(
    @Param('stockId') stockId: number,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('alertType') alertType?: string,
    @Query('excludeAlertTypes') excludeAlertTypesRaw?: string,
    @Query('includeTotal') includeTotal?: string
  ): Promise<PaginatedResponse<ChatroomStocksAlerts>> {
    const types = alertType ? [alertType] : undefined;
    const excludeAlertTypes = excludeAlertTypesRaw
      ?.split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const shouldIncludeTotal = includeTotal === 'true';
    return this.chatroomListeningService.getChatroomStocksAlerts(
      stockId,
      limit,
      offset,
      startDate,
      endDate,
      types,
      excludeAlertTypes,
      shouldIncludeTotal
    );
  }

  @Get('ai-chat-interactions/:stockId')
  async getChatroomAiChatInteractions(
    @Param('stockId') stockId: number,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
    @Query('session_id') sessionId?: string,
    @Query('username') username?: string
  ): Promise<PaginatedResponse<ChatroomAiChatInteractions>> {
    return this.chatroomListeningService.getChatroomAiChatInteractions(stockId, limit, offset, sessionId, username);
  }

  @Get('stocks-news-chat/:stockId')
  async getChatroomStocksNewsChat(
    @Param('stockId') stockId: number,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string
  ): Promise<PaginatedResponse<ChatroomStocksNewsChat>> {
    return this.chatroomListeningService.getChatroomStocksNewsChat(stockId, limit, offset, startDate, endDate);
  }

  @Get('chat-sentiments/:stockId')
  async getChatroomStocksChatSentiments(
    @Param('stockId') stockId: number,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string
  ): Promise<ChatroomStocksChatSentiments[]> {
    return this.chatroomListeningService.getChatroomStocksChatSentiments(
      stockId,
      startDate,
      endDate
    );
  }

  @Get('sentiment-latest/:stockId')
  async getStocksSentimentLatest(
    @Param('stockId') stockId: number
  ): Promise<StocksSentimentLatest[]> {
    return this.chatroomListeningService.getStocksSentimentLatest(stockId);
  }

  @Post('stock-comments/search')
  async searchStockComments(
    @Body() body: { stock_id: number; text: string; top_k?: number }
  ): Promise<any> {
    console.log(`[ChatroomListening] searchStockComments request received for stock ${body.stock_id}`);
    return this.chatroomListeningService.searchStockComments(
      body.stock_id,
      body.text,
      body.top_k
    );
  }



  @Get('stock-comments/download/:filename')
  async downloadStockCommentsCsv(
    @Param('filename') filename: string,
    @Res() res: Response
  ): Promise<void> {
    const result = await this.chatroomListeningService.downloadStockCommentsCsv(filename);

    res.set({
      'Content-Type': 'text/csv',
      'Content-Disposition': `attachment; filename="${filename}"`,
    });

    res.send(result.data);
  }

  @Delete('ai-chat-interactions/:sessionId')
  async deleteChatroomAiChatInteraction(
    @Param('sessionId') sessionId: string
  ): Promise<void> {
    return this.chatroomListeningService.deleteChatroomAiChatInteraction(sessionId);
  }
}
