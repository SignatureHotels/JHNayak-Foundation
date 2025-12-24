import { Module } from '@nestjs/common';
import { MailerModule } from '@nestjs-modules/mailer';
import { MailService } from './mail.service';
import { MailController } from './mail.controller';

@Module({
    imports: [
        MailerModule.forRootAsync({
            useFactory: () => ({
                transport: {
                    host: process.env.SMTP_HOST || 'smtp.example.com',
                    port: parseInt(process.env.SMTP_PORT || '587'),
                    secure: false, // true for 465, false for other ports
                    auth: {
                        user: process.env.SMTP_USER || 'user',
                        pass: process.env.SMTP_PASS || 'pass',
                    },
                },
                defaults: {
                    from: '"Argus AI" <no-reply@equitiesfirst.com>',
                },
            }),
        }),
    ],
    controllers: [MailController],
    providers: [MailService],
    exports: [MailService],
})
export class MailModule { }
