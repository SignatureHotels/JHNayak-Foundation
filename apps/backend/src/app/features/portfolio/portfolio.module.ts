import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../common/database/database.module';
import { PortfolioService } from './portfolio.service';
import { PortfolioController } from './portfolio.controller';
import { QueryEngine } from '../../common/query-engine';
import { MailModule } from '../../mail/mail.module';
import { SupportMailService } from './supportmail.service';

@Module({
  imports: [DatabaseModule, MailModule],
  providers: [PortfolioService, QueryEngine, SupportMailService],
  controllers: [PortfolioController],
  exports: [PortfolioService],
})
export class PortfolioModule {}
