import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  Request,
} from '@nestjs/common';
import { NewsFeedItem, PaginatedResponse } from '@ef-workspace/shared-utility';
import { NewsService } from './news.service';

@Controller('news')
export class NewsController {
  constructor(private readonly newsService: NewsService) {}

  @Get('stock/:stockId')
  async getStockNewsFeed(
    @Param('stockId', ParseIntPipe) stockId: number,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
    @Query('kind') kind?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('search') search?: string,
    @Query('includeTotal') includeTotal?: string
  ): Promise<PaginatedResponse<NewsFeedItem>> {
    const shouldIncludeTotal = includeTotal === 'true';
    return this.newsService.getStockNewsFeed(
      stockId,
      limit,
      offset,
      kind,
      startDate,
      endDate,
      search,
      shouldIncludeTotal
    );
  }

  @Get('portfolio/:portfolioId')
  async getPortfolioNewsFeed(
    @Param('portfolioId', ParseIntPipe) portfolioId: number,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
    @Query('sector_filters') sectorFilters?: string,
    @Query('sentiment_filters') sentimentFilters?: string,
    @Query('source_type_filters') sourceTypeFilters?: string
  ): Promise<PaginatedResponse<NewsFeedItem>> {
    const sectors = (sectorFilters || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const sentiments = (sentimentFilters || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const sourceTypes = (sourceTypeFilters || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    return this.newsService.getPortfolioNewsFeed(
      portfolioId,
      limit,
      offset,
      sectors,
      sentiments,
      sourceTypes
    );
  }

  @Get('market')
  async getMarketNewsFeed(
    @Request() req: { user?: { sub?: number } },
    @Query('country') country?: string,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
    @Query('sector_filters') sectorFilters?: string,
    @Query('sentiment_filters') sentimentFilters?: string,
    @Query('source_type_filters') sourceTypeFilters?: string
  ): Promise<PaginatedResponse<NewsFeedItem>> {
    const sectors = (sectorFilters || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const sentiments = (sentimentFilters || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const sourceTypes = (sourceTypeFilters || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    return this.newsService.getMarketNewsFeed(
      Number(req.user?.sub),
      country,
      limit,
      offset,
      sectors,
      sentiments,
      sourceTypes
    );
  }
}
