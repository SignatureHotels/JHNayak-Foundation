import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PortfolioModule } from './features/portfolio/portfolio.module';
import { ChatroomListeningModule } from './features/chatroom-listening/chatroom-listening.module';
import { FundamentalsModule } from './features/fundamentals/fundamentals.module';
import { InsightsModule } from './features/insights/insights.module';
import { ResearchCopilotModule } from './features/research-copilot/research-copilot.module';
import { AiIntegrationModule } from './features/ai-integration/ai-integration.module';
import { MailModule } from './mail/mail.module';
import { ValuationModule } from './features/valuation/valuation.module';
import { TranscriptsModule } from './features/transcripts/transcripts.module';
import { AuthModule } from './features/auth/auth.module';

import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PortfolioModule,
    ChatroomListeningModule,
    FundamentalsModule,
    InsightsModule,
    ResearchCopilotModule,
    AiIntegrationModule,
    MailModule,
    ValuationModule,
    TranscriptsModule,
    AuthModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
