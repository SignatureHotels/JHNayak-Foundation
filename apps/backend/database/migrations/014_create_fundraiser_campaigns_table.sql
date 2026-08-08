-- Store public fundraiser campaign requests submitted from the Get Involved page.

CREATE TABLE IF NOT EXISTS public.fundraiser_campaigns (
  id SERIAL PRIMARY KEY,
  campaign_title TEXT NOT NULL,
  goal_amount INTEGER NOT NULL CHECK (goal_amount > 0),
  target_date DATE NOT NULL,
  description TEXT NOT NULL,
  image_name TEXT,
  status TEXT NOT NULL DEFAULT 'launched',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS fundraiser_campaigns_created_at_idx
ON public.fundraiser_campaigns (created_at DESC);

CREATE INDEX IF NOT EXISTS fundraiser_campaigns_target_date_idx
ON public.fundraiser_campaigns (target_date);
