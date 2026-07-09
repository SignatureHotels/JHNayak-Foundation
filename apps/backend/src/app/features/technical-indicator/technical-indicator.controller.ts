import { Controller, Get, Query } from '@nestjs/common';
import {
  TechnicalIndicatorAnalysis,
  TechnicalIndicatorV2,
  EnhancedCompositeSignal,
  TechnicalAiOutlook,
  TechnicalAiNewsSummary,
  TechnicalAiEvent,
  TechnicalAlphaScore,
  TechnicalSentimentScore,
  TechnicalNewsScore,
  TechnicalEventsScore,
  TechnicalFundamentalGrade,
} from '@ef-workspace/shared-utility';
import {
  TechnicalIndicatorPriceHigh,
  TechnicalIndicatorProfile,
  TechnicalIndicatorService,
} from './technical-indicator.service';

@Controller('technical-indicator')
export class TechnicalIndicatorController {
  constructor(
    private readonly technicalIndicatorService: TechnicalIndicatorService
  ) { }

  @Get('profile')
  async getProfile(
    @Query('symbol') symbol = ''
  ): Promise<TechnicalIndicatorProfile | null> {
    return this.technicalIndicatorService.getProfile(symbol);
  }

  @Get('price-high-24h')
  async getPriceHigh24h(
    @Query('stockId') stockId = ''
  ): Promise<TechnicalIndicatorPriceHigh> {
    return this.technicalIndicatorService.getPriceHigh24h(Number(stockId));
  }

  @Get('indicator-v2')
  async getTechnicalIndicatorV2(
    @Query('stockId') stockId = '',
    @Query('days') days = '30'
  ): Promise<TechnicalIndicatorV2[]> {
    return this.technicalIndicatorService.getTechnicalIndicatorV2(
      Number(stockId),
      Number(days)
    );
  }

  @Get('analysis')
  async getIndicatorAnalysis(
    @Query('stockId') stockId = '',
    @Query('days') days?: string,
    @Query('metric') metric?: string
  ): Promise<TechnicalIndicatorAnalysis[]> {
    const daysNumber =
      days !== undefined && days !== '' ? Number(days) : undefined;

    return this.technicalIndicatorService.getIndicatorAnalysis(
      Number(stockId),
      daysNumber,
      metric
    );
  }

  @Get('enhanced-composite-signals')
  async getEnhancedCompositeSignals(
    @Query('stockId') stockId = '',
    @Query('timeframe') timeframe = '1D',
    @Query('limit') limit = '10'
  ): Promise<EnhancedCompositeSignal[]> {
    return this.technicalIndicatorService.getEnhancedCompositeSignals(
      Number(stockId),
      timeframe,
      Number(limit)
    );
  }

  @Get('ai-technical-outlook')
  async getAiTechnicalOutlook(
    @Query('stockId') stockId = '',
    @Query('timeframe') timeframe = '1D'
  ): Promise<TechnicalAiOutlook | null> {
    return this.technicalIndicatorService.getAiTechnicalOutlook(
      Number(stockId),
      timeframe
    );
  }

  @Get('news-summary')
  async getAiNewsSummary(
    @Query('stockId') stockId = ''
  ): Promise<TechnicalAiNewsSummary | null> {
    return this.technicalIndicatorService.getAiNewsSummary(Number(stockId));
  }

  @Get('events')
  async getTechnicalEvents(
    @Query('stockId') stockId = '',
    @Query('limit') limit = '1'
  ): Promise<TechnicalAiEvent[]> {
    return this.technicalIndicatorService.getTechnicalEvents(
      Number(stockId),
      Number(limit)
    );
  }

  @Get('alpha-score')
  async getAlphaScore(
    @Query('stockId') stockId = ''
  ): Promise<TechnicalAlphaScore | null> {
    return this.technicalIndicatorService.getAlphaScore(Number(stockId));
  }

  @Get('sentiment-score')
  async getSentimentScore(
    @Query('stockId') stockId = '',
    @Query('days') days = '30'
  ): Promise<TechnicalSentimentScore[]> {
    return this.technicalIndicatorService.getSentimentScore(
      Number(stockId),
      Number(days)
    );
  }

  @Get('news-score')
  async getNewsScore(
    @Query('stockId') stockId = '',
    @Query('days') days = '30'
  ): Promise<TechnicalNewsScore[]> {
    return this.technicalIndicatorService.getNewsScore(
      Number(stockId),
      Number(days)
    );
  }

  @Get('events-score')
  async getEventsScore(
    @Query('stockId') stockId = '',
    @Query('days') days = '30'
  ): Promise<TechnicalEventsScore[]> {
    return this.technicalIndicatorService.getEventsScore(
      Number(stockId),
      Number(days)
    );
  }

  @Get('fundamental-grades')
  async getFundamentalGrades(
    @Query('stockId') stockId = '',
    @Query('days') days = '30'
  ): Promise<TechnicalFundamentalGrade[]> {
    return this.technicalIndicatorService.getFundamentalGrades(
      Number(stockId),
      Number(days)
    );
  }
}