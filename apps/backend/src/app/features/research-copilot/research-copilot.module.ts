import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../common/database/database.module';
import { ResearchCopilotService } from './research-copilot.service';
import { ResearchCopilotController } from './research-copilot.controller';
import { QueryEngine } from '../../common/query-engine';

@Module({
    imports: [DatabaseModule],
    providers: [ResearchCopilotService, QueryEngine],
    controllers: [ResearchCopilotController],
    exports: [ResearchCopilotService],
})
export class ResearchCopilotModule { }
