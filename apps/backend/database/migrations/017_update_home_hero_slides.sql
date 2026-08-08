-- Add slide support to the Home hero CMS JSON while preserving existing content.
-- Applied by: yarn backend:migrate

UPDATE public.page_sections ps
SET content = jsonb_set(
  ps.content,
  '{slides}',
  jsonb_build_array(
    jsonb_build_object(
      'id', 'home-hero-1',
      'headline', COALESCE(ps.content ->> 'headline', 'Together, we can build a future where everyone has a chance to thrive.'),
      'mediaType', 'image',
      'mediaSrc', COALESCE(ps.content ->> 'backgroundImage', '/assets/hero-home.jpg'),
      'mediaAlt', 'Hands gathered together in support of a shared mission',
      'durationMs', 6500,
      'ctas', COALESCE(
        (
          SELECT jsonb_agg(
            CASE
              WHEN cta.value ->> 'id' = 'support-mission'
                THEN jsonb_set(cta.value, '{path}', '"/get-involved/donate"'::jsonb)
              ELSE cta.value
            END
          )
          FROM jsonb_array_elements(COALESCE(ps.content -> 'ctas', '[]'::jsonb)) AS cta(value)
        ),
        '[]'::jsonb
      )
    )
  ),
  true
)
FROM public.pages p
WHERE ps.page_id = p.id
  AND p.slug = 'home'
  AND ps.section_key = 'hero'
  AND NOT (ps.content ? 'slides');
