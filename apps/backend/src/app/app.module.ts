import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PortfolioModule } from './features/portfolio/portfolio.module';
import { ChatroomListeningModule } from './features/chatroom-listening/chatroom-listening.module';
import { FundamentalsModule } from './features/fundamentals/fundamentals.module';
@Module({
  imports: [PortfolioModule, ChatroomListeningModule, FundamentalsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
