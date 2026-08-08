-- CMS pages + section content (JSON) for the public site.
-- Applied by: yarn backend:migrate

CREATE TABLE IF NOT EXISTS public.pages (
  id          SERIAL PRIMARY KEY,
  slug        TEXT NOT NULL,
  title       TEXT NOT NULL,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT pages_slug_unique UNIQUE (slug)
);

CREATE TABLE IF NOT EXISTS public.page_sections (
  id           SERIAL PRIMARY KEY,
  page_id      INTEGER NOT NULL REFERENCES public.pages(id) ON DELETE CASCADE,
  section_key  TEXT NOT NULL,
  content      JSONB NOT NULL DEFAULT '{}'::jsonb,
  sort_order   INTEGER NOT NULL DEFAULT 0,
  CONSTRAINT page_sections_page_section_unique UNIQUE (page_id, section_key)
);

CREATE INDEX IF NOT EXISTS page_sections_page_id_idx
  ON public.page_sections (page_id);

-- Seed page registry (sidebar list)
INSERT INTO public.pages (slug, title)
VALUES
  ('home', 'Home'),
  ('about', 'About'),
  ('programs', 'Programs'),
  ('impact', 'Impact'),
  ('stories', 'Stories'),
  ('get-involved', 'Get Involved')
ON CONFLICT (slug) DO NOTHING;

-- Seed Home sections from current frontend constants
INSERT INTO public.page_sections (page_id, section_key, content, sort_order)
SELECT p.id, v.section_key, v.content::jsonb, v.sort_order
FROM public.pages p
CROSS JOIN (
  VALUES
    (
      'hero',
      '{
        "headline": "Together, we can build a future where everyone has a chance to thrive.",
        "backgroundImage": "/assets/hero-home.jpg",
        "ctas": [
          {
            "id": "support-mission",
            "label": "Support Our Mission",
            "path": "/get-involved/donate",
            "variant": "primary"
          },
          {
            "id": "see-impact",
            "label": "See Our Impact",
            "path": "/impact",
            "variant": "secondary"
          }
        ],
        "slides": [
          {
            "id": "home-hero-1",
            "headline": "Together, we can build a future where everyone has a chance to thrive.",
            "mediaType": "image",
            "mediaSrc": "/assets/hero-home.jpg",
            "mediaAlt": "Hands gathered together in support of a shared mission",
            "durationMs": 6500,
            "ctas": [
              {
                "id": "support-mission",
                "label": "Support Our Mission",
                "path": "/get-involved/donate",
                "variant": "primary"
              },
              {
                "id": "see-impact",
                "label": "See Our Impact",
                "path": "/impact",
                "variant": "secondary"
              }
            ]
          }
        ]
      }',
      1
    ),
    (
      'countings',
      '{
        "items": [
          { "id": "lives-supported", "value": "2.5M+", "label": "Lives Supported" },
          { "id": "villages-reached", "value": "1,200", "label": "Villages Reached" },
          { "id": "active-volunteers", "value": "15k", "label": "Active Volunteers" },
          { "id": "completed-projects", "value": "450+", "label": "Completed Projects" }
        ]
      }',
      2
    ),
    (
      'our_story',
      '{
        "eyebrow": "Our Story",
        "heading": "Bridging traditional values with modern philanthropic efficiency.",
        "body": "Rooted in deep empathy and a commitment to sustained growth, the JH Nayak Foundation works across rural India to nurture potential. We believe that true empowerment comes from providing the right tools, education, and healthcare access to communities that have been historically overlooked.",
        "quote": "Our mission is to cultivate environments where every individual has the resources to grow, contribute, and lead with dignity.",
        "ctaLabel": "Know Our Story",
        "ctaPath": "/about",
        "imageSrc": "/assets/our-story.jpg",
        "imageAlt": "An elder and a young student sharing a warm moment outdoors in a rural community"
      }',
      3
    )
) AS v(section_key, content, sort_order)
WHERE p.slug = 'home'
ON CONFLICT (page_id, section_key) DO NOTHING;
