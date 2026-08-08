import { Module, Provider } from '@nestjs/common';
import { existsSync, readFileSync } from 'fs';
import { resolve } from 'path';
import { Pool, type PoolConfig } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';

export const DATABASE_CONNECTION = 'DATABASE_CONNECTION';
export const DIGITAL_TWIN_DATABASE_CONNECTION =
  'DIGITAL_TWIN_DATABASE_CONNECTION';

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

const createPool = (config: {
  hostKey: string;
  portKey: string;
  userKey: string;
  passwordKey: string;
  nameKey: string;
  timeoutKey: string;
  defaultTimeoutMs: number;
  sslModeKey?: string;
  defaultSslMode?: 'disable' | 'require';
  maxConnections?: number;
}): Pool => {
  const dbHost = getDbConfigValue(config.hostKey);
  const dbPort = Number(getDbConfigValue(config.portKey) || 5432);
  const dbUser = getDbConfigValue(config.userKey);
  const dbPassword = getDbConfigValue(config.passwordKey);
  const dbName = getDbConfigValue(config.nameKey);
  const queryTimeoutMs = Number(
    getDbConfigValue(config.timeoutKey) || config.defaultTimeoutMs
  );
  const sslMode = (
    (config.sslModeKey ? getDbConfigValue(config.sslModeKey) : '') ||
    config.defaultSslMode ||
    'disable'
  ).toLowerCase();

  const poolConfig: PoolConfig = {
    host: dbHost,
    port: dbPort,
    user: dbUser,
    password: dbPassword,
    database: dbName,
    max: config.maxConnections ?? 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
    keepAlive: true,
  };

  if (sslMode && sslMode !== 'disable') {
    poolConfig.ssl = {
      rejectUnauthorized: false,
    };
  }

  const pool = new Pool(poolConfig);

  pool.on('connect', (client) => {
    client.query(`SET statement_timeout = ${queryTimeoutMs}`).catch(() => {
      // Non-fatal: log but don't block the connection
    });
  });

  return pool;
};

const databaseProvider: Provider = {
  provide: DATABASE_CONNECTION,
  useFactory: async () => {
    const pool = createPool({
      hostKey: 'DB_HOST',
      portKey: 'DB_PORT',
      userKey: 'DB_USERNAME',
      passwordKey: 'DB_PASSWORD',
      nameKey: 'DB_NAME',
      timeoutKey: 'DB_QUERY_TIMEOUT_MS',
      defaultTimeoutMs: 300000,
      sslModeKey: 'DB_SSL_MODE',
      defaultSslMode: 'disable',
      maxConnections: 20,
    });

    return drizzle(pool);
  },
};

const digitalTwinDatabaseProvider: Provider = {
  provide: DIGITAL_TWIN_DATABASE_CONNECTION,
  useFactory: async () => {
    const pool = createPool({
      hostKey: 'DIGITAL_TWIN_DB_HOST',
      portKey: 'DIGITAL_TWIN_DB_PORT',
      userKey: 'DIGITAL_TWIN_DB_USERNAME',
      passwordKey: 'DIGITAL_TWIN_DB_PASSWORD',
      nameKey: 'DIGITAL_TWIN_DB_NAME',
      timeoutKey: 'DIGITAL_TWIN_DB_QUERY_TIMEOUT_MS',
      defaultTimeoutMs: 120000,
      sslModeKey: 'DIGITAL_TWIN_DB_SSL_MODE',
      defaultSslMode: 'require',
      maxConnections: 10,
    });

    return drizzle(pool);
  },
};

@Module({
  providers: [databaseProvider, digitalTwinDatabaseProvider],
  exports: [databaseProvider, digitalTwinDatabaseProvider],
})
export class DatabaseModule {}
