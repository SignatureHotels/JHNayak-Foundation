import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../common/database/database.module';
import { QueryEngine } from '../../common/query-engine';
import { MailModule } from '../../mail/mail.module';
import { ContentModule } from '../content/content.module';
import { NewsletterController } from './newsletter.controller';
import { NewsletterService } from './newsletter.service';

@Module({
  imports: [ContentModule, DatabaseModule, MailModule],
  controllers: [NewsletterController],
  providers: [NewsletterService, QueryEngine],
  exports: [NewsletterService],
})
export class NewsletterModule {}
