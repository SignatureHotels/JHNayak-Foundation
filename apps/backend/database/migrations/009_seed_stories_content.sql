-- Seed Stories page CMS sections.
-- Applied by: yarn backend:migrate

INSERT INTO public.pages (slug, title)
VALUES ('stories', 'Stories')
ON CONFLICT (slug) DO UPDATE
SET title = EXCLUDED.title;

INSERT INTO public.page_sections (page_id, section_key, content, sort_order)
SELECT p.id, v.section_key, v.content::jsonb, v.sort_order
FROM public.pages p
CROSS JOIN (
  VALUES
    (
      'hero',
      '{
        "headline": "Stories of Change",
        "tagline": "Discover the authentic journeys of individuals and communities rising to new heights through targeted empowerment and nurturing care."
      }',
      1
    ),
    (
      'catalog',
      '{
        "categories": [
          { "id": "education", "label": "Education" },
          { "id": "health", "label": "Health" },
          { "id": "women", "label": "Women" },
          { "id": "youth", "label": "Youth" },
          { "id": "community", "label": "Community" }
        ],
        "stories": [
          {
            "id": "maya-journey-to-tech",
            "createdAt": "2026-01-05T08:00:00.000Z",
            "categoryId": "education",
            "title": "Lighting the Path: Maya''s Journey to Tech",
            "excerpt": "From a small village with limited resources, Maya has emerged as a leading voice in her community, using digital literacy to bridge gaps and mentor younger learners.",
            "location": "Odisha, India",
            "imageSrc": "/assets/our-story.jpg",
            "imageAlt": "A student leader standing in a bright learning center",
            "featured": true
          },
          {
            "id": "clinic-beneath-the-trees",
            "createdAt": "2026-01-04T08:00:00.000Z",
            "categoryId": "health",
            "title": "A Clinic Beneath the Trees",
            "excerpt": "Bringing essential maternal care directly to remote areas, ensuring mothers and infants thrive together in supportive environments.",
            "location": "Jharkhand, India",
            "imageSrc": "/assets/hero-home.jpg",
            "imageAlt": "A community health worker speaking with families outdoors"
          },
          {
            "id": "weaving-heritage",
            "createdAt": "2026-01-03T08:00:00.000Z",
            "categoryId": "community",
            "title": "Weaving Heritage",
            "excerpt": "Traditional artisans are preserving local craft while building dependable livelihoods through cooperative support and market access.",
            "location": "Assam, India",
            "imageSrc": "/assets/our-story.jpg",
            "imageAlt": "An artisan weaving handmade baskets"
          },
          {
            "id": "fields-of-dreams",
            "createdAt": "2026-01-02T08:00:00.000Z",
            "categoryId": "youth",
            "title": "Fields of Dreams",
            "excerpt": "Village sports clubs are helping young people build confidence, discipline, friendship, and a stronger sense of possibility.",
            "location": "Maharashtra, India",
            "imageSrc": "/assets/hero-home.jpg",
            "imageAlt": "Youth playing football on a village field"
          },
          {
            "id": "micro-entrepreneurs",
            "createdAt": "2026-01-01T08:00:00.000Z",
            "categoryId": "women",
            "title": "The Micro-Entrepreneurs",
            "excerpt": "Empowering women with seed capital and training to start small businesses, transforming not just their families'' economies, but the social fabric of their villages.",
            "location": "Rajasthan, India",
            "imageSrc": "/assets/our-story.jpg",
            "imageAlt": "Women entrepreneurs reviewing business records together"
          }
        ]
      }',
      2
    ),
    (
      'newsletter',
      '{
        "heading": "Stay Connected",
        "body": "Receive stories of change in your inbox. Join our community of supporters witnessing the impact of nurtured growth.",
        "placeholder": "Your email address",
        "buttonLabel": "Subscribe"
      }',
      3
    )
) AS v(section_key, content, sort_order)
WHERE p.slug = 'stories'
ON CONFLICT (page_id, section_key) DO NOTHING;
