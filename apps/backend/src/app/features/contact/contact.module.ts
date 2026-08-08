import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from '../../common/database/database.module';
import { QueryEngine } from '../../common/query-engine';
import { MailModule } from '../../mail/mail.module';
import { ContactController } from './contact.controller';
import { ContactService } from './contact.service';

@Module({
  imports: [ConfigModule, DatabaseModule, MailModule],
  controllers: [ContactController],
  providers: [ContactService, QueryEngine],
  exports: [ContactService],
})
export class ContactModule {}
