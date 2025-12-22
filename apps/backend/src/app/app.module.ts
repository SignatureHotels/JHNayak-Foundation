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

@Module({
  imports: [PortfolioModule, ChatroomListeningModule, FundamentalsModule, InsightsModule, ResearchCopilotModule, AiIntegrationModule, MailModule, ValuationModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
