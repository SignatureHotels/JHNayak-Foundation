import { MiddlewareConsumer, Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PortfolioModule } from './features/portfolio/portfolio.module';
import { ChatroomListeningModule } from './features/chatroom-listening/chatroom-listening.module';
import { FundamentalsModule } from './features/fundamentals/fundamentals.module';
import { InsightsModule } from './features/insights/insights.module';
import { NewsModule } from './features/news/news.module';
import { ResearchCopilotModule } from './features/research-copilot/research-copilot.module';
import { AiIntegrationModule } from './features/ai-integration/ai-integration.module';
import { MailModule } from './mail/mail.module';
import { ValuationModule } from './features/valuation/valuation.module';
import { EarningsModule } from './features/earnings/earnings.module';
import { TranscriptsModule } from './features/transcripts/transcripts.module';
import { ReportsModule } from './features/reports/reports.module';
import { AuthModule } from './features/auth/auth.module';
import { TechnicalIndicatorModule } from './features/technical-indicator/technical-indicator.module';
import { DigitalTwinModule } from './features/digital-twin/digital-twin.module';
import { CompareStocksModule } from './features/compare-stocks/compare-stocks.module';
import { Level } from 'pino';
import { AppLoggerModule } from './common/logger/logger.module';
import { ConfigModule } from '@nestjs/config';
import AuthMiddleware from './middlewares/auth.middleware';
import { RedisModule } from './common/redis/redis.module';

import { UsersModule } from './features/users/users.module';
import { UserPreferencesModule } from './features/user-preferences/user-preferences.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['apps/backend/.env', '.env'],
    }),
    AppLoggerModule.forRootAsync({
      useFactory: () => ({
        appName: process.env.APP_NAME || 'Argus-Backend',
        logLevel: (process.env.LOG_LEVEL as Level) || 'info',
        logRequests: process.env.LOG_REQUESTS === 'true',
        logHeaders: process.env.LOG_HEADERS === 'true',
        enablePerformanceLogging:
          process.env.ENABLE_PERFORMANCE_LOGGING === 'true',
        slowRequestThreshold: process.env.SLOW_REQUEST_THRESHOLD
          ? parseInt(process.env.SLOW_REQUEST_THRESHOLD)
          : 5000,
      }),
    }),
    RedisModule,
    PortfolioModule,
    ChatroomListeningModule,
    FundamentalsModule,
    InsightsModule,
    NewsModule,
    ResearchCopilotModule,
    AiIntegrationModule,
    MailModule,
    ValuationModule,
    EarningsModule,
    TranscriptsModule,
    AuthModule,
    ReportsModule,
    TechnicalIndicatorModule,
    DigitalTwinModule,
    CompareStocksModule,
    UsersModule,
    UserPreferencesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware).forRoutes('*');
  }
}
