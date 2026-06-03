import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { DatabaseModule } from '../../common/database/database.module';
import { QueryEngine } from '../../common/query-engine';
import { EarningsController } from './earnings.controller';
import { EarningsService } from './earnings.service';

@Module({
  imports: [HttpModule, DatabaseModule],
  controllers: [EarningsController],
  providers: [EarningsService, QueryEngine],
  exports: [EarningsService],
})
export class EarningsModule {}
