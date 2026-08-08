-- Store public volunteer applications submitted from the Get Involved page.

CREATE TABLE IF NOT EXISTS public.volunteer_applications (
  id SERIAL PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  date_of_birth DATE NOT NULL,
  current_city TEXT NOT NULL,
  interests JSONB NOT NULL DEFAULT '[]'::jsonb,
  skills JSONB NOT NULL DEFAULT '[]'::jsonb,
  motivation TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'submitted',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS volunteer_applications_created_at_idx
ON public.volunteer_applications (created_at DESC);

CREATE INDEX IF NOT EXISTS volunteer_applications_email_idx
ON public.volunteer_applications (email);
