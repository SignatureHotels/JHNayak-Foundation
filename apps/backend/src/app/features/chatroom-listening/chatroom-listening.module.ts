import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { DatabaseModule } from '../../common/database/database.module';
import { ChatroomListeningService } from './chatroom-listening.service';
import { ChatroomListeningController } from './chatroom-listening.controller';
import { QueryEngine } from '../../common/query-engine';

@Module({
  imports: [DatabaseModule, HttpModule],
  providers: [ChatroomListeningService, QueryEngine],
  controllers: [ChatroomListeningController],
})
export class ChatroomListeningModule { }

