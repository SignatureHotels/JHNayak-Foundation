import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../common/database/database.module';
import { FundamentalsService } from './fundamentals.service';
import { FundamentalsController } from './fundamentals.controller';
import { QueryEngine } from '../../common/query-engine';

@Module({
  imports: [DatabaseModule],
  providers: [FundamentalsService, QueryEngine],
  controllers: [FundamentalsController],
})
export class FundamentalsModule {}

