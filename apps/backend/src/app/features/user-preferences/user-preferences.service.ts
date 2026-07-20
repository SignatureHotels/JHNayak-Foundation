import { Inject, Injectable, Logger } from '@nestjs/common';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { BaseService } from '../../common/base.service';
import { QueryEngine } from '../../common/query-engine';
import {
  SCHEMA_NAMES,
  TABLE_NAMES,
  VIEW_NAMES,
} from '../../common/database/constants';
import { sql } from 'drizzle-orm';

@Injectable()
export class UserPreferencesService extends BaseService {
  private readonly logger = new Logger(UserPreferencesService.name);

  constructor(
    @Inject('DATABASE_CONNECTION') database: NodePgDatabase,
    private readonly queryEngine: QueryEngine
  ) {
    super(database);
  }

  async getUserPreferences(
    userId: number,
    pageKey: string
  ): Promise<Record<string, unknown>> {
    try {
      const result = await this.queryEngine.executeSql`
        SELECT preferences
        FROM ${sql.raw(
          VIEW_NAMES[SCHEMA_NAMES.SEMANTIC_DB].VW_USER_PREFERENCES
        )}
        WHERE user_id = ${userId} AND page_key = ${pageKey}
      `;
      if (result.rows.length === 0) {
        return {};
      }
      return (
        (result.rows[0] as { preferences: Record<string, unknown> })
          .preferences || {}
      );
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : String(error);
      this.logger.error(
        `Failed to get preferences for user ${userId}, page ${pageKey}: ${msg}`
      );
      return {};
    }
  }

  async updateUserPreferences(
    userId: number,
    pageKey: string,
    preferences: Record<string, unknown>
  ): Promise<boolean> {
    try {
      await this.queryEngine.executeSql`
        INSERT INTO ${sql.raw(
          TABLE_NAMES[SCHEMA_NAMES.INGEST_DB].USER_PREFERENCES
        )} (user_id, page_key, preferences, updated_at)
        VALUES (${userId}, ${pageKey}, ${JSON.stringify(preferences)}, NOW())
        ON CONFLICT (user_id, page_key)
        DO UPDATE SET
          preferences = EXCLUDED.preferences,
          updated_at = NOW()
      `;
      return true;
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : String(error);
      this.logger.error(
        `Failed to update preferences for user ${userId}, page ${pageKey}: ${msg}`
      );
      throw error;
    }
  }
}
