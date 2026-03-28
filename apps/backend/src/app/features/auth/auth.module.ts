import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { MailModule } from '../../mail/mail.module';
import { QueryEngine } from '../../common/query-engine';
import { DatabaseModule } from '../../common/database/database.module';
import { PortfolioModule } from '../portfolio/portfolio.module';

@Module({
    imports: [
        MailModule,
        DatabaseModule,
        PortfolioModule,
        JwtModule.register({
            secret: process.env.JWT_SECRET || 'secretKey', // In production use Env var
            signOptions: { expiresIn: '24h' },
        }),
    ],
    controllers: [AuthController],
    providers: [AuthService, QueryEngine], // Provide QueryEngine if not global
    exports: [AuthService],
})
export class AuthModule { }
