import { Controller, Get, Param } from '@nestjs/common';
import { ChatroomListeningService } from './chatroom-listening.service';
import {
  StocksChatroomFilters,
  StocksSentimentAnalysis,
  StocksPriceDataHistory,
  StocksWordCloudMetrics,
  ChatroomStocksAlerts,
  ChatroomAiChatInteractions,
  ChatroomStocksNewsChat,
} from '@ef-workspace/shared-utility';

@Controller('chatroom-listening')
export class ChatroomListeningController {
  constructor(
    private readonly chatroomListeningService: ChatroomListeningService
  ) {}

  @Get('filters')
  async getStocksChatroomFilters(): Promise<StocksChatroomFilters[]> {
    return this.chatroomListeningService.getStocksChatroomFilters();
  }

  @Get('sentiment-analysis/:stockId')
  async getStocksSentimentAnalysis(
    @Param('stockId') stockId: number
  ): Promise<StocksSentimentAnalysis[]> {
    return this.chatroomListeningService.getStocksSentimentAnalysis(stockId);
  }

  @Get('price-data-history/:stockId')
  async getStocksPriceDataHistory(
    @Param('stockId') stockId: number
  ): Promise<StocksPriceDataHistory[]> {
    return this.chatroomListeningService.getStocksPriceDataHistory(stockId);
  }

  @Get('word-cloud-metrics/:stockId')
  async getStocksWordCloudMetrics(
    @Param('stockId') stockId: number
  ): Promise<StocksWordCloudMetrics[]> {
    return this.chatroomListeningService.getStocksWordCloudMetrics(stockId);
  }

  @Get('stocks-alerts/:stockId')
  async getChatroomStocksAlerts(
    @Param('stockId') stockId: number
  ): Promise<ChatroomStocksAlerts[]> {
    return this.chatroomListeningService.getChatroomStocksAlerts(stockId);
  }

  @Get('ai-chat-interactions/:stockId')
  async getChatroomAiChatInteractions(
    @Param('stockId') stockId: number
  ): Promise<ChatroomAiChatInteractions[]> {
    return this.chatroomListeningService.getChatroomAiChatInteractions(stockId);
  }

  @Get('stocks-news-chat/:stockId')
  async getChatroomStocksNewsChat(
    @Param('stockId') stockId: number
  ): Promise<ChatroomStocksNewsChat[]> {
    return this.chatroomListeningService.getChatroomStocksNewsChat(stockId);
  }
}

