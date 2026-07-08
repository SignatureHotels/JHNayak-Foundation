import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { DatabaseModule } from '../../common/database/database.module';
import { QueryEngine } from '../../common/query-engine';
import { TechnicalIndicatorController } from './technical-indicator.controller';
import { TechnicalIndicatorService } from './technical-indicator.service';

@Module({
  imports: [HttpModule, DatabaseModule],
  controllers: [TechnicalIndicatorController],
  providers: [TechnicalIndicatorService, QueryEngine],
})
export class TechnicalIndicatorModule {}
