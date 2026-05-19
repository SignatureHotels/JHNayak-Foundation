import { Controller, Get, Param, Query, InternalServerErrorException } from '@nestjs/common';
import { TranscriptsService } from './transcripts.service';
import { TranscriptsAudioService } from './transcripts-audio.service';
import { ReportsPdfService } from '../reports/reports-pdf.service';
import { CompanyTranscript, MarketIndexes } from '@ef-workspace/shared-utility';

@Controller('transcripts')
export class TranscriptsController {
    constructor(
        private readonly transcriptsService: TranscriptsService,
        private readonly transcriptsAudioService: TranscriptsAudioService,
        private readonly reportsPdfService: ReportsPdfService
    ) { }

    @Get('document')
    async getDocumentUrl(
        @Query('path') documentPath: string,
    ): Promise<{ pdf_url: string }> {
        if (!documentPath) {
            throw new InternalServerErrorException('Document path is required');
        }
        return this.reportsPdfService.getSignedPdfUrl(documentPath);
    }

    @Get('document-exists')
    async documentExists(
        @Query('path') documentPath: string,
    ): Promise<{ exists: boolean }> {
        if (!documentPath) {
            throw new InternalServerErrorException('Document path is required');
        }
        const exists = await this.reportsPdfService.objectExists(documentPath);
        return { exists };
    }

    @Get('market-indexes')
    async getStockMarketIndexes(): Promise<MarketIndexes[]> {
        return this.transcriptsService.getStockMarketIndexes();
    }

    @Get('audio')
    async getAudioUrl(
        @Query('path') audioPath: string,
    ): Promise<{ audio_url: string }> {
        if (!audioPath) {
            throw new InternalServerErrorException('Audio path is required');
        }
        return this.transcriptsAudioService.getSignedAudioUrl(audioPath);
    }

    @Get('content')
    async getTranscriptContent(
        @Query('ticker') ticker: string,
        @Query('quarter') quarter: string,
        @Query('year') year: number,
        @Query('transcriptId') transcriptId?: number,
        @Query('stockId') stockId?: number,
    ) {
        return this.transcriptsService.getTranscriptContent(ticker, quarter, Number(year), transcriptId ? Number(transcriptId) : undefined, stockId ? Number(stockId) : undefined);
    }

    @Get(':ticker')
    async getTranscripts(
        @Param('ticker') ticker: string,
        @Query('stockId') stockId?: number,
    ): Promise<CompanyTranscript[]> {
        if (stockId) {
            return this.transcriptsService.getTranscriptsByStockId(Number(stockId));
        }
        return this.transcriptsService.getTranscriptsByTicker(ticker);
    }
}
