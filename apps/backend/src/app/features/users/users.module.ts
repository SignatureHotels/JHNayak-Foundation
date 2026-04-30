import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PortfolioModule } from '../portfolio/portfolio.module';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { QueryEngine } from '../../common/query-engine';
import { DatabaseModule } from '../../common/database/database.module';

import { MailModule } from '../../mail/mail.module';
import { getAccessTokenTtl, resolveJwtSecret } from '../auth/auth.config';

@Module({
    imports: [
        DatabaseModule,
        MailModule,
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
    controllers: [UsersController],
    providers: [UsersService, QueryEngine],
    exports: [UsersService],
})
export class UsersModule { }
