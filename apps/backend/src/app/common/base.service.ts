import { Inject } from '@nestjs/common';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';

export class BaseService {
  protected readonly database: NodePgDatabase;
  constructor(@Inject('DATABASE_CONNECTION') database: NodePgDatabase) {
    this.database = database;
  }
}
