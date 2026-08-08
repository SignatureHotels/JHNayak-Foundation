-- Create users table in public schema (default for this small app).
-- Applied by: yarn backend:migrate

CREATE TABLE IF NOT EXISTS public.users (
  user_id         SERIAL PRIMARY KEY,
  first_name      TEXT NOT NULL,
  last_name       TEXT NOT NULL,
  email           TEXT NOT NULL,
  password        TEXT NOT NULL,
  role            TEXT NOT NULL DEFAULT 'user',
  email_verified  BOOLEAN NOT NULL DEFAULT FALSE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT users_email_unique UNIQUE (email)
);

CREATE INDEX IF NOT EXISTS users_email_lower_idx
  ON public.users (LOWER(email));

CREATE INDEX IF NOT EXISTS users_email_verified_idx
  ON public.users (email_verified);
