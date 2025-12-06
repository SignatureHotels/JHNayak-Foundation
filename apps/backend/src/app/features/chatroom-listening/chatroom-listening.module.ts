import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../common/database/database.module';
import { ChatroomListeningService } from './chatroom-listening.service';
import { ChatroomListeningController } from './chatroom-listening.controller';
import { QueryEngine } from '../../common/query-engine';

@Module({
  imports: [DatabaseModule],
  providers: [ChatroomListeningService, QueryEngine],
  controllers: [ChatroomListeningController],
})
export class ChatroomListeningModule {}

