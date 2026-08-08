/**
 * Simple SQL migration runner for the JH Nayak Foundation backend.
 *
 * Usage (from repo root):
 *   yarn backend:migrate
 *
 * New tables/changes:
 *   1. Add apps/backend/database/migrations/00X_description.sql
 *   2. Run yarn backend:migrate
 */
const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

const ENV_PATHS = [
  path.resolve(process.cwd(), 'apps/backend/.env'),
  path.resolve(process.cwd(), '.env'),
];

const stripWrappingQuotes = (value) => {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
};

const loadEnvFile = () => {
  for (const envPath of ENV_PATHS) {
    if (!fs.existsSync(envPath)) continue;

    const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq <= 0) continue;
      const key = trimmed.slice(0, eq).trim();
      const value = stripWrappingQuotes(trimmed.slice(eq + 1));
      if (process.env[key] === undefined) {
        process.env[key] = value;
      }
    }
    return envPath;
  }
  return null;
};

const required = (key) => {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required env var: ${key}`);
  }
  return value;
};

async function main() {
  const loadedFrom = loadEnvFile();
  const migrationsDir = path.resolve(
    process.cwd(),
    'apps/backend/database/migrations'
  );

  if (!fs.existsSync(migrationsDir)) {
    throw new Error(`Migrations folder not found: ${migrationsDir}`);
  }

  const sslMode = (process.env.DB_SSL_MODE || 'disable').toLowerCase();
  const pool = new Pool({
    host: required('DB_HOST'),
    port: Number(process.env.DB_PORT || 5432),
    user: required('DB_USERNAME'),
    password: required('DB_PASSWORD'),
    database: required('DB_NAME'),
    ssl:
      sslMode && sslMode !== 'disable'
        ? { rejectUnauthorized: false }
        : undefined,
  });

  const client = await pool.connect();

  try {
    console.log(
      `Migrating database "${process.env.DB_NAME}"${
        loadedFrom ? ` (env: ${loadedFrom})` : ''
      }`
    );

    await client.query(`
      CREATE TABLE IF NOT EXISTS public.schema_migrations (
        id SERIAL PRIMARY KEY,
        filename TEXT NOT NULL UNIQUE,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    const { rows: appliedRows } = await client.query(
      `SELECT filename FROM public.schema_migrations ORDER BY filename`
    );
    const applied = new Set(appliedRows.map((row) => row.filename));

    const files = fs
      .readdirSync(migrationsDir)
      .filter((name) => name.endsWith('.sql'))
      .sort();

    if (files.length === 0) {
      console.log('No migration files found.');
      return;
    }

    let ran = 0;

    for (const filename of files) {
      if (applied.has(filename)) {
        console.log(`skip  ${filename}`);
        continue;
      }

      const sql = fs.readFileSync(path.join(migrationsDir, filename), 'utf8');
      console.log(`apply ${filename}`);

      await client.query('BEGIN');
      try {
        await client.query(sql);
        await client.query(
          `INSERT INTO public.schema_migrations (filename) VALUES ($1)`,
          [filename]
        );
        await client.query('COMMIT');
        ran += 1;
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      }
    }

    console.log(
      ran === 0
        ? 'Database is up to date.'
        : `Applied ${ran} migration(s) successfully.`
    );
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((error) => {
  console.error('Migration failed:', error.message);
  process.exit(1);
});
