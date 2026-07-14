import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from '../../common/database/database.module';
import { DigitalTwinQueryEngine } from '../../common/digital-twin-query-engine';
import { DigitalTwinController } from './digital-twin.controller';
import { DigitalTwinService } from './digital-twin.service';

@Module({
  imports: [ConfigModule, HttpModule, DatabaseModule],
  controllers: [DigitalTwinController],
  providers: [DigitalTwinService, DigitalTwinQueryEngine],
})
export class DigitalTwinModule {}
