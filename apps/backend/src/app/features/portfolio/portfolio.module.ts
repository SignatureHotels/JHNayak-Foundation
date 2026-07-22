import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../common/database/database.module';
import { PortfolioService } from './portfolio.service';
import { PortfolioController } from './portfolio.controller';
import { QueryEngine } from '../../common/query-engine';
import { MailModule } from '../../mail/mail.module';
import { SupportMailService } from './supportmail.service';
import { InsightsModule } from '../insights/insights.module';

// Sub-services
import { PortfolioHelperService } from './sub-services/portfolio-helper.service';
import { PortfolioStocksService } from './sub-services/portfolio-stocks.service';
import { MarketStocksService } from './sub-services/market-stocks.service';
import { PortfolioSummaryService } from './sub-services/portfolio-summary.service';
import { PortfolioMutationsService } from './sub-services/portfolio-mutations.service';

const subServices = [
  PortfolioHelperService,
  PortfolioStocksService,
  MarketStocksService,
  PortfolioSummaryService,
  PortfolioMutationsService,
];

@Module({
  imports: [DatabaseModule, MailModule, InsightsModule],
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
