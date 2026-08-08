import { Module } from '@nestjs/common';
import { ContentModule } from '../content/content.module';
import { HomeController } from './home.controller';
import { HomeService } from './home.service';

@Module({
  imports: [ContentModule],
  controllers: [HomeController],
  providers: [HomeService],
  exports: [HomeService],
})
export class HomeModule {}
