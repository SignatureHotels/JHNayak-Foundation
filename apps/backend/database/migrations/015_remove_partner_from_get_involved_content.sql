-- Remove the deprecated "Become a Partner" contribution from existing CMS content.

UPDATE public.page_sections section
SET content = jsonb_set(
  section.content,
  '{items}',
  COALESCE(
    (
      SELECT jsonb_agg(item ORDER BY ord)
      FROM jsonb_array_elements(section.content->'items') WITH ORDINALITY AS items(item, ord)
      WHERE item->>'id' <> 'partner'
    ),
    '[]'::jsonb
  )
)
FROM public.pages page
WHERE page.id = section.page_id
  AND page.slug = 'get-involved'
  AND section.section_key = 'contributions'
  AND section.content ? 'items';

UPDATE public.page_sections section
SET content = jsonb_set(
  section.content,
  '{items}',
  COALESCE(
    (
      SELECT jsonb_agg(item ORDER BY ord)
      FROM jsonb_array_elements(section.content->'items') WITH ORDINALITY AS items(item, ord)
      WHERE item->>'id' <> 'company-sponsor'
    ),
    '[]'::jsonb
  )
)
FROM public.pages page
WHERE page.id = section.page_id
  AND page.slug = 'get-involved'
  AND section.section_key = 'faq'
  AND section.content ? 'items';
