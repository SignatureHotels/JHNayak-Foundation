import { Module, Provider } from '@nestjs/common';
import {} from '@ef-workspace/shared-utility';
import { Client } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';

const databaseProvider: Provider = {
  provide: 'DATABASE_CONNECTION',
  useFactory: async () => {
    const client = new Client({
      host: process.env.DB_HOST || '',
      port: Number(process.env.DB_PORT || 5432),
      user: process.env.DB_USERNAME || '',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || '',
      ssl: {
        rejectUnauthorized: false,
      },
    });
    await client.connect();
    return drizzle(client);
  },
};

@Module({
  providers: [databaseProvider],
  exports: [databaseProvider],
})
export class DatabaseModule {}
