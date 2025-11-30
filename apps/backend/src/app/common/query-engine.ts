import { Inject, Injectable } from '@nestjs/common';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { BaseService } from './base.service';
import { Assume, sql } from 'drizzle-orm';
import { QueryResult, QueryResultRow } from 'pg';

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
    return this.database.execute(q);
  }
}
