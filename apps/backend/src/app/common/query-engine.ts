import { Inject, Injectable, RequestTimeoutException } from '@nestjs/common';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { BaseService } from './base.service';
import { Assume, sql } from 'drizzle-orm';
import { QueryResult, QueryResultRow } from 'pg';

// PostgreSQL error code for statement_timeout cancellation
const PG_STATEMENT_TIMEOUT_CODE = '57014';

@Injectable()
export class QueryEngine extends BaseService {
  constructor(@Inject('DATABASE_CONNECTION') database: NodePgDatabase) {
    super(database);
  }

  async executeSql<T extends Record<string, unknown>>(
    query: TemplateStringsArray,
    ...params: any[]
  ): Promise<QueryResult<Assume<T, QueryResultRow>>> {
    const q = sql<T>(query, ...params);
    try {
      return await this.database.execute(q);
    } catch (error: any) {
      // Catch PostgreSQL statement_timeout and return a user-friendly message
      const pgCode = error?.code ?? error?.cause?.code;
      if (pgCode === PG_STATEMENT_TIMEOUT_CODE) {
        throw new RequestTimeoutException(
          'Query timed out. Try filtering by a specific date range or sector.'
        );
      }
      throw error;
    }
  }
}
