import { Module, forwardRef } from '@nestjs/common';
import { DatabaseModule } from '../../common/database/database.module';
import { QueryEngine } from '../../common/query-engine';
import { PortfolioModule } from '../portfolio/portfolio.module';
import { NewsController } from './news.controller';
import { NewsService } from './news.service';
import { NewsPortfolioFeedService } from './sub-services/news-portfolio-feed.service';
import { NewsStockFeedService } from './sub-services/news-stock-feed.service';

@Module({
  imports: [DatabaseModule, forwardRef(() => PortfolioModule)],
  providers: [
    NewsService,
    NewsStockFeedService,
    NewsPortfolioFeedService,
    QueryEngine,
  ],
  controllers: [NewsController],
  exports: [NewsService],
})
export class NewsModule {}
