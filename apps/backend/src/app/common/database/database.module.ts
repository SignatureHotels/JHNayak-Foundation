import { Module, Provider } from '@nestjs/common';
import { existsSync, readFileSync } from 'fs';
import { resolve } from 'path';
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';

const DB_ENV_FILE_PATHS = ['apps/backend/.env', '.env'];

const stripWrappingQuotes = (value: string): string => {
  const trimmed = value.trim();

  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }

  return trimmed;
};

const readEnvFileValue = (key: string): string | null => {
  for (const envPath of DB_ENV_FILE_PATHS) {
    const absolutePath = resolve(process.cwd(), envPath);

    if (!existsSync(absolutePath)) {
      continue;
    }

    const lines = readFileSync(absolutePath, 'utf8').split(/\r?\n/);
    const matchingLine = lines.find((line) =>
      new RegExp(`^\\s*${key}\\s*=`).test(line)
    );

    if (!matchingLine) {
      continue;
    }

    return stripWrappingQuotes(matchingLine.slice(matchingLine.indexOf('=') + 1));
  }

  return null;
};

const getDbConfigValue = (key: string): string => {
  const fileValue = readEnvFileValue(key);

  if (fileValue !== null) {
    return fileValue;
  }

  const processValue = process.env[key];

  if (processValue !== undefined) {
    return stripWrappingQuotes(processValue);
  }

  return '';
};

const databaseProvider: Provider = {
  provide: 'DATABASE_CONNECTION',
  useFactory: async () => {
    const dbHost = getDbConfigValue('DB_HOST');
    const dbPort = Number(getDbConfigValue('DB_PORT') || 5432);
    const dbUser = getDbConfigValue('DB_USERNAME');
    const dbPassword = getDbConfigValue('DB_PASSWORD');
    const dbName = getDbConfigValue('DB_NAME');

    // Read timeout from env — default 5 minutes (300,000 ms)
    const queryTimeoutMs = Number(
      getDbConfigValue('DB_QUERY_TIMEOUT_MS') || 300000
    );

    const pool = new Pool({
      host: dbHost,
      port: dbPort,
      user: dbUser,
      password: dbPassword,
      database: dbName,
      ssl: {
        rejectUnauthorized: false,
      },
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
      keepAlive: true,
    });

    // Set statement_timeout on every new connection automatically.
    // This ensures ALL queries across the entire backend are cancelled
    // if they exceed the configured timeout — no changes needed per service.
    pool.on('connect', (client) => {
      client.query(`SET statement_timeout = ${queryTimeoutMs}`).catch(() => {
        // Non-fatal: log but don't block the connection
      });
    });

    return drizzle(pool);
  },
};

@Module({
  providers: [databaseProvider],
  exports: [databaseProvider],
})
export class DatabaseModule { }
