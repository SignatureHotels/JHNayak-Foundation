-- Seed Impact page CMS sections.
-- Applied by: yarn backend:migrate

INSERT INTO public.page_sections (page_id, section_key, content, sort_order)
SELECT p.id, v.section_key, v.content::jsonb, v.sort_order
FROM public.pages p
CROSS JOIN (
  VALUES
    (
      'intro',
      '{
        "headline": "Change that can be seen, measured and felt",
        "body": "At JH Nayak Foundation, we believe in transparent, impactful change. Our programs are designed not just to provide relief, but to foster long-term sustainable growth across communities in India. Explore our measurable outcomes and the human stories behind them.",
        "imageSrc": "/assets/our-story.jpg",
        "imageAlt": "Community members working together on rural development"
      }',
      1
    ),
    (
      'quote',
      '{
        "quote": "Real impact is not a number alone; it is dignity restored, opportunity opened, and communities moving forward together.",
        "attribution": "JH Nayak Foundation"
      }',
      2
    )
) AS v(section_key, content, sort_order)
WHERE p.slug = 'impact'
ON CONFLICT (page_id, section_key) DO NOTHING;
