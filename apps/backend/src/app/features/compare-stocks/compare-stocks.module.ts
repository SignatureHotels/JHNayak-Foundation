import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { CompareStocksController } from './compare-stocks.controller';
import { CompareStocksService } from './compare-stocks.service';

@Module({
  imports: [HttpModule],
  controllers: [CompareStocksController],
  providers: [CompareStocksService],
  exports: [CompareStocksService],
})
export class CompareStocksModule {}
