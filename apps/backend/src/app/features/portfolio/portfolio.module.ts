import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../common/database/database.module';
import { PortfolioService } from './portfolio.service';
import { PortfolioController } from './portfolio.controller';
import { QueryEngine } from '../../common/query-engine';
import { MailModule } from '../../mail/mail.module';
import { SupportMailService } from './supportmail.service';

// Sub-services
import { PortfolioHelperService } from './sub-services/portfolio-helper.service';
import { PortfolioStocksService } from './sub-services/portfolio-stocks.service';
import { MarketStocksService } from './sub-services/market-stocks.service';
import { PortfolioNewsService } from './sub-services/portfolio-news.service';
import { PortfolioSummaryService } from './sub-services/portfolio-summary.service';
import { PortfolioMutationsService } from './sub-services/portfolio-mutations.service';

const subServices = [
  PortfolioHelperService,
  PortfolioStocksService,
  MarketStocksService,
  PortfolioNewsService,
  PortfolioSummaryService,
  PortfolioMutationsService,
];

@Module({
  imports: [DatabaseModule, MailModule],
  providers: [
    PortfolioService,
    QueryEngine,
    SupportMailService,
    ...subServices,
  ],
  controllers: [PortfolioController],
  exports: [PortfolioService, ...subServices],
})
export class PortfolioModule {}
