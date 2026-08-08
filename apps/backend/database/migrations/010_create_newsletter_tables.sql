-- Newsletter subscribers and campaign tracking.
-- Applied by: yarn backend:migrate

CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'active',
  unsubscribe_token TEXT NOT NULL UNIQUE,
  subscribed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  confirmed_at TIMESTAMPTZ,
  unsubscribed_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT newsletter_subscribers_status_check
    CHECK (status IN ('active', 'unsubscribed'))
);

CREATE INDEX IF NOT EXISTS newsletter_subscribers_status_idx
  ON public.newsletter_subscribers (status);

CREATE TABLE IF NOT EXISTS public.newsletter_campaigns (
  id SERIAL PRIMARY KEY,
  content_type TEXT NOT NULL,
  content_id TEXT,
  subject TEXT NOT NULL,
  preview TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'sent',
  recipient_count INTEGER NOT NULL DEFAULT 0,
  sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT newsletter_campaigns_content_type_check
    CHECK (content_type IN ('story', 'program', 'general')),
  CONSTRAINT newsletter_campaigns_status_check
    CHECK (status IN ('draft', 'sent', 'failed'))
);

CREATE INDEX IF NOT EXISTS newsletter_campaigns_created_at_idx
  ON public.newsletter_campaigns (created_at DESC);

CREATE TABLE IF NOT EXISTS public.newsletter_campaign_recipients (
  id SERIAL PRIMARY KEY,
  campaign_id INTEGER NOT NULL REFERENCES public.newsletter_campaigns(id) ON DELETE CASCADE,
  subscriber_id INTEGER REFERENCES public.newsletter_subscribers(id) ON DELETE SET NULL,
  email TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'queued',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT newsletter_campaign_recipients_status_check
    CHECK (status IN ('queued', 'sent', 'failed'))
);

CREATE INDEX IF NOT EXISTS newsletter_campaign_recipients_campaign_idx
  ON public.newsletter_campaign_recipients (campaign_id);
