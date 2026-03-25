import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PortfolioModule } from '../portfolio/portfolio.module';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { QueryEngine } from '../../common/query-engine';
import { DatabaseModule } from '../../common/database/database.module';

import { MailModule } from '../../mail/mail.module';

@Module({
    imports: [
        DatabaseModule,
        MailModule,
        PortfolioModule,
        JwtModule.register({
            secret: process.env.JWT_SECRET || 'secretKey',
            signOptions: { expiresIn: '24h' },
        }),
    ],
    controllers: [UsersController],
    providers: [UsersService, QueryEngine],
    exports: [UsersService],
})
export class UsersModule { }
