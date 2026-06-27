import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MailerModule } from '@nestjs-modules/mailer';
import { MailService } from './mail.service';
import { MailController } from './mail.controller';

function smtpFromConfig(config: ConfigService) {
  const host = config.getOrThrow<string>('SMTP_HOST').trim();
  const user = config.getOrThrow<string>('SMTP_USER').trim();
  const pass = config.getOrThrow<string>('SMTP_PASS').trim();
  if (!host || !user || !pass) {
    throw new Error(
      'SMTP_HOST, SMTP_USER, and SMTP_PASS must be set to non-empty values'
    );
  }
  const port = parseInt(config.get<string>('SMTP_PORT')?.trim() || '587', 10);
  return { host, user, pass, port };
}

/**
 * SMTP mail delivery.
 * Stock add/delete alerts use `ADDING_NEW_STOCKS_ALERTS` (single email or comma/semicolon list).
 */
@Module({
  imports: [
    ConfigModule,
    MailerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const { host, user, pass, port } = smtpFromConfig(config);
        return {
          transport: {
            host,
            port,
            secure: port === 465,
            auth: { user, pass },
          },
          defaults: {
            from: '"Argus AI" <no-reply@equitiesfirst.com>',
          },
        };
      },
    }),
  ],
  controllers: [MailController],
  providers: [MailService],
  exports: [MailService],
})
export class MailModule {}
