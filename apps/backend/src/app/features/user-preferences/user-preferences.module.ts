import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../common/database/database.module';
import { QueryEngine } from '../../common/query-engine';
import { AuthModule } from '../auth/auth.module';
import { UserPreferencesController } from './user-preferences.controller';
import { UserPreferencesService } from './user-preferences.service';

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [UserPreferencesController],
  providers: [UserPreferencesService, QueryEngine],
  exports: [UserPreferencesService],
})
export class UserPreferencesModule {}
