-- Store public donation intents submitted from the Get Involved page.
-- Payment gateway integration can use these rows as the donation lead/source record.

CREATE TABLE IF NOT EXISTS public.donations (
  id SERIAL PRIMARY KEY,
  frequency TEXT NOT NULL CHECK (frequency IN ('monthly', 'one-time')),
  amount INTEGER NOT NULL CHECK (amount > 0),
  designation TEXT NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  pan_number TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS donations_created_at_idx
ON public.donations (created_at DESC);

CREATE INDEX IF NOT EXISTS donations_email_idx
ON public.donations (email);
