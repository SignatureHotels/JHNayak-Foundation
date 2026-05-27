import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { MailModule } from '../../mail/mail.module';
import { QueryEngine } from '../../common/query-engine';
import { DatabaseModule } from '../../common/database/database.module';
import { RedisModule } from '../../common/redis/redis.module';
import { PortfolioModule } from '../portfolio/portfolio.module';
import { getAccessTokenTtl, resolveJwtSecret } from './auth.config';
import { AuthOtpRedisService } from './auth-otp-redis.service';
import { AuthSessionService } from './session.service';
import { LoginRateLimitService } from './login-rate-limit.service';

@Module({
  imports: [
    MailModule,
    DatabaseModule,
    RedisModule,
    PortfolioModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: resolveJwtSecret(configService),
        signOptions: { expiresIn: getAccessTokenTtl(configService) },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    QueryEngine,
    AuthSessionService,
    AuthOtpRedisService,
    LoginRateLimitService,
  ],
  exports: [AuthService],
})
export class AuthModule {}
