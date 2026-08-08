import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../common/database/database.module';
import { QueryEngine } from '../../common/query-engine';
import { ContentPagesService } from './pages/content-pages.service';
import { ContentUploadController } from './upload/content-upload.controller';

@Module({
  imports: [DatabaseModule],
  controllers: [ContentUploadController],
  providers: [ContentPagesService, QueryEngine],
  exports: [ContentPagesService],
})
export class ContentModule {}
