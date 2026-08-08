import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../common/database/database.module';
import { QueryEngine } from '../../common/query-engine';
import { FundraisersController } from './fundraisers.controller';
import { FundraisersService } from './fundraisers.service';

@Module({
  imports: [DatabaseModule],
  controllers: [FundraisersController],
  providers: [FundraisersService, QueryEngine],
  exports: [FundraisersService],
})
export class FundraisersModule {}
