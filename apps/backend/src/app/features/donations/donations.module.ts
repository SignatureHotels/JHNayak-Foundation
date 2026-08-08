import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../common/database/database.module';
import { QueryEngine } from '../../common/query-engine';
import { DonationsController } from './donations.controller';
import { DonationsService } from './donations.service';

@Module({
  imports: [DatabaseModule],
  controllers: [DonationsController],
  providers: [DonationsService, QueryEngine],
  exports: [DonationsService],
})
export class DonationsModule {}
