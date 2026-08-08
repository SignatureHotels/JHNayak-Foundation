-- Seed About page CMS sections (page row already exists from 002).
-- Applied by: yarn backend:migrate

INSERT INTO public.page_sections (page_id, section_key, content, sort_order)
SELECT p.id, v.section_key, v.content::jsonb, v.sort_order
FROM public.pages p
CROSS JOIN (
  VALUES
    (
      'hero',
      '{
        "headline": "About JH Nayak Foundation",
        "tagline": "Bridging traditional values with modern philanthropic efficiency to create sustainable community impact.",
        "backgroundImage": "/assets/hero-home.jpg"
      }',
      1
    ),
    (
      'origin_story',
      '{
        "heading": "Our Origin Story",
        "paragraphs": [
          "Founded on the belief that genuine growth springs from nurtured communities, the JH Nayak Foundation began as a small initiative in rural landscapes. We recognized a profound disconnect between traditional wisdom and modern resources.",
          "Our journey has always been about empathetic action. By listening first, we have built a foundation that doesn''t just offer aid, but cultivates self-reliance, ensuring that every seed planted has the strength to weather tomorrow''s storms."
        ],
        "imageSrc": "/assets/our-story.jpg",
        "imageAlt": "Community members gathered outdoors in a rural village discussion"
      }',
      2
    ),
    (
      'mission_vision',
      '{
        "cards": [
          {
            "id": "mission",
            "title": "Our Mission",
            "body": "To empower underserved communities through sustainable initiatives in education, healthcare, and livelihood, bridging the gap between potential and opportunity with steadfast dedication.",
            "variant": "light",
            "icon": "target"
          },
          {
            "id": "vision",
            "title": "Our Vision",
            "body": "A world where equitable access to resources is a fundamental reality, allowing every individual to thrive within a nurturing, self-sustaining community landscape.",
            "variant": "dark",
            "icon": "eye"
          }
        ]
      }',
      3
    )
) AS v(section_key, content, sort_order)
WHERE p.slug = 'about'
ON CONFLICT (page_id, section_key) DO NOTHING;
