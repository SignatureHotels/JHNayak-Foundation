import { Module, Provider } from '@nestjs/common';
import {} from '@ef-workspace/shared-utility';
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';

const databaseProvider: Provider = {
  provide: 'DATABASE_CONNECTION',
  useFactory: async () => {
    const pool = new Pool({
      host: process.env.DB_HOST || '',
      port: Number(process.env.DB_PORT || 5432),
      user: process.env.DB_USERNAME || '',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || '',
      ssl: {
        rejectUnauthorized: false,
      },
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
      keepAlive: true,
    });

    return drizzle(pool);
  },
};

@Module({
  providers: [databaseProvider],
  exports: [databaseProvider],
})
export class DatabaseModule {}
