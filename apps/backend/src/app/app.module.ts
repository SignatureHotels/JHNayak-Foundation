import { MiddlewareConsumer, Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MailModule } from './mail/mail.module';
import { AuthModule } from './features/auth/auth.module';
import { AboutModule } from './features/about/about.module';
import { ContactModule } from './features/contact/contact.module';
import { ContentModule } from './features/content/content.module';
import { HomeModule } from './features/home/home.module';
import { ImpactModule } from './features/impact/impact.module';
import { GetInvolvedModule } from './features/get-involved/get-involved.module';
import { DonationsModule } from './features/donations/donations.module';
import { FundraisersModule } from './features/fundraisers/fundraisers.module';
import { NewsletterModule } from './features/newsletter/newsletter.module';
import { ProgramsModule } from './features/programs/programs.module';
import { StoriesModule } from './features/stories/stories.module';
import { VolunteersModule } from './features/volunteers/volunteers.module';
import { Level } from 'pino';
import { AppLoggerModule } from './common/logger/logger.module';
import { ConfigModule } from '@nestjs/config';
import AuthMiddleware from './middlewares/auth.middleware';
import { RedisModule } from './common/redis/redis.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['apps/backend/.env', '.env'],
    }),
    AppLoggerModule.forRootAsync({
      useFactory: () => ({
        appName: process.env.APP_NAME || 'JHNayak-Backend',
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
    MailModule,
    AuthModule,
    HomeModule,
    AboutModule,
    ContactModule,
    ContentModule,
    DonationsModule,
    FundraisersModule,
    GetInvolvedModule,
    ImpactModule,
    NewsletterModule,
    ProgramsModule,
    StoriesModule,
    VolunteersModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware).forRoutes('*');
  }
}
