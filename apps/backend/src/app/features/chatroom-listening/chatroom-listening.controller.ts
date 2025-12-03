import { Controller, Get, Param } from '@nestjs/common';
import { ChatroomListeningService } from './chatroom-listening.service';
import {
  StocksChatroomFilters,
  StocksSentimentAnalysis,
  StocksPriceDataHistory,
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
}

