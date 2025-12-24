import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../common/database/database.module';
import { TranscriptsService } from './transcripts.service';
import { TranscriptsAudioService } from './transcripts-audio.service';
import { TranscriptsController } from './transcripts.controller';
import { QueryEngine } from '../../common/query-engine';

@Module({
    imports: [DatabaseModule],
    providers: [TranscriptsService, TranscriptsAudioService, QueryEngine],
    controllers: [TranscriptsController],
    exports: [TranscriptsService, TranscriptsAudioService],
})
export class TranscriptsModule { }
