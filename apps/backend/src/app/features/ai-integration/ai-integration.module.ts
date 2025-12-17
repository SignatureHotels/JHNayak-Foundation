import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { AiIntegrationController } from './ai-integration.controller';
import { AiIntegrationService } from './ai-integration.service';

@Module({
    imports: [HttpModule, ConfigModule],
    controllers: [AiIntegrationController],
    providers: [AiIntegrationService],
    exports: [AiIntegrationService],
})
export class AiIntegrationModule { }
