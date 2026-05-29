import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { AiIntegrationController } from './ai-integration.controller';
import { AiIntegrationService } from './ai-integration.service';
import { DatabaseModule } from '../../common/database/database.module';
import { QueryEngine } from '../../common/query-engine';
import { ResearchCopilotModule } from '../research-copilot/research-copilot.module';

@Module({
    imports: [HttpModule, ConfigModule, DatabaseModule, ResearchCopilotModule],
    controllers: [AiIntegrationController],
    providers: [AiIntegrationService, QueryEngine],
    exports: [AiIntegrationService],
})
export class AiIntegrationModule { }
