import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../common/database/database.module';
import { PortfolioService } from './portfolio.service';
import { PortfolioController } from './portfolio.controller';
import { QueryEngine } from '../../common/query-engine';
import { MailModule } from '../../mail/mail.module';

@Module({
  imports: [DatabaseModule, MailModule],
  providers: [PortfolioService, QueryEngine],
  controllers: [PortfolioController],
  exports: [PortfolioService],
})
export class PortfolioModule { }
