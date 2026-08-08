import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../common/database/database.module';
import { QueryEngine } from '../../common/query-engine';
import { VolunteersController } from './volunteers.controller';
import { VolunteersService } from './volunteers.service';

@Module({
  imports: [DatabaseModule],
  controllers: [VolunteersController],
  providers: [VolunteersService, QueryEngine],
  exports: [VolunteersService],
})
export class VolunteersModule {}
