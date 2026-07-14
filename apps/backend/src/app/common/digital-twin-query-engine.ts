import { Inject, Injectable, RequestTimeoutException } from '@nestjs/common';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Assume, sql } from 'drizzle-orm';
import { QueryResult, QueryResultRow } from 'pg';
import { DIGITAL_TWIN_DATABASE_CONNECTION } from './database/database.module';

const PG_STATEMENT_TIMEOUT_CODE = '57014';

@Injectable()
export class DigitalTwinQueryEngine {
  constructor(
    @Inject(DIGITAL_TWIN_DATABASE_CONNECTION)
    private readonly database: NodePgDatabase
  ) {}

  async executeSql<T extends Record<string, unknown>>(
    query: TemplateStringsArray,
    ...params: unknown[]
  ): Promise<QueryResult<Assume<T, QueryResultRow>>> {
    const q = sql<T>(query, ...params);
    try {
      return await this.database.execute(q);
    } catch (error: unknown) {
      const pgCode =
        (error as { code?: string; cause?: { code?: string } })?.code ??
        (error as { cause?: { code?: string } })?.cause?.code;

      if (pgCode === PG_STATEMENT_TIMEOUT_CODE) {
        throw new RequestTimeoutException(
          'Digital twin query timed out. Try a more specific ticker or filter.'
        );
      }
      throw error;
    }
  }
}
