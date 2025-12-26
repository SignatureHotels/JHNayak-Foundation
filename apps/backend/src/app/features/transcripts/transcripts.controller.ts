import { Controller, Get, Param, Query, InternalServerErrorException } from '@nestjs/common';
import { TranscriptsService } from './transcripts.service';
import { TranscriptsAudioService } from './transcripts-audio.service';
import { CompanyTranscript } from '@ef-workspace/shared-utility';

@Controller('transcripts')
export class TranscriptsController {
    constructor(
        private readonly transcriptsService: TranscriptsService,
        private readonly transcriptsAudioService: TranscriptsAudioService
    ) { }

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
    ) {
        return this.transcriptsService.getTranscriptContent(ticker, quarter, Number(year), transcriptId ? Number(transcriptId) : undefined);
    }

    @Get(':ticker')
    async getTranscripts(@Param('ticker') ticker: string): Promise<CompanyTranscript[]> {
        return this.transcriptsService.getTranscriptsByTicker(ticker);
    }
}
