-- Add Impact page quote band CMS section.
-- Applied by: yarn backend:migrate

INSERT INTO public.page_sections (page_id, section_key, content, sort_order)
SELECT p.id, 'quote', '{
  "quote": "Real impact is not a number alone; it is dignity restored, opportunity opened, and communities moving forward together.",
  "attribution": "JH Nayak Foundation"
}'::jsonb, 2
FROM public.pages p
WHERE p.slug = 'impact'
ON CONFLICT (page_id, section_key)
DO UPDATE SET
  content = EXCLUDED.content,
  sort_order = EXCLUDED.sort_order;
