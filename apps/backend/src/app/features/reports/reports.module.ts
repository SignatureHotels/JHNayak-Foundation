import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../common/database/database.module';
import { HttpModule } from '@nestjs/axios';
import { ReportsService } from './reports.service';
import { ReportsPdfService } from './reports-pdf.service';
import { ReportsController } from './reports.controller';
import { QueryEngine } from '../../common/query-engine';

@Module({
    imports: [DatabaseModule, HttpModule],
    providers: [ReportsService, ReportsPdfService, QueryEngine],
    controllers: [ReportsController],
    exports: [ReportsService, ReportsPdfService],
})
export class ReportsModule { }
