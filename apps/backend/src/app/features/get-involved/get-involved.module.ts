import { Module } from '@nestjs/common';
import { ContentModule } from '../content/content.module';
import { GetInvolvedController } from './get-involved.controller';
import { GetInvolvedService } from './get-involved.service';

@Module({
  imports: [ContentModule],
  controllers: [GetInvolvedController],
  providers: [GetInvolvedService],
  exports: [GetInvolvedService],
})
export class GetInvolvedModule {}
