import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { MailModule } from '../../mail/mail.module';
import { QueryEngine } from '../../common/query-engine';
import { DatabaseModule } from '../../common/database/database.module';
import { PortfolioModule } from '../portfolio/portfolio.module';

function resolveJwtSecret(configService: ConfigService): string {
  const secret = configService.getOrThrow<string>('JWT_SECRET');
  const trimmed = secret.trim();
  console.log('trimmed', trimmed);
  if (!trimmed) {
    throw new Error(
      'JWT_SECRET is set but empty; set a strong secret in the environment'
    );
  }
  return trimmed;
}

@Module({
  imports: [
    MailModule,
    DatabaseModule,
    PortfolioModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: resolveJwtSecret(configService),
        signOptions: { expiresIn: '24h' },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, QueryEngine],
  exports: [AuthService],

})
export class AuthModule { }
