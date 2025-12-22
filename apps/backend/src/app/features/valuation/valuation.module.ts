
import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ValuationController } from './valuation.controller';
import { ValuationService } from './valuation.service';

@Module({
    imports: [HttpModule],
    controllers: [ValuationController],
    providers: [ValuationService],
    exports: [ValuationService],
})
export class ValuationModule { }
