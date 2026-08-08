import { Module } from '@nestjs/common';
import { ContentModule } from '../content/content.module';
import { AboutController } from './about.controller';
import { AboutService } from './about.service';

@Module({
  imports: [ContentModule],
  controllers: [AboutController],
  providers: [AboutService],
  exports: [AboutService],
})
export class AboutModule {}
