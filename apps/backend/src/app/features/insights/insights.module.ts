import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../common/database/database.module';
import { InsightsService } from './insights.service';
import { InsightsController } from './insights.controller';
import { QueryEngine } from '../../common/query-engine';

@Module({
  imports: [DatabaseModule],
  providers: [InsightsService, QueryEngine],
  controllers: [InsightsController],
  exports: [InsightsService],
})
export class InsightsModule {}
