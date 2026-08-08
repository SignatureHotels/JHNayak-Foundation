-- Seed Get Involved page CMS sections.
-- Applied by: yarn backend:migrate

INSERT INTO public.pages (slug, title)
VALUES ('get-involved', 'Get Involved')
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
        "headline": "There is a place for everyone in this movement.",
        "body": "Whether you have time to spare, resources to share, or a voice to amplify our cause, your contribution matters. Join us in cultivating sustainable change across communities.",
        "imageSrc": "/assets/our-story.jpg",
        "imageAlt": "Community members and volunteers planting together"
      }',
      1
    ),
    (
      'contributions',
      '{
        "heading": "How Will You Contribute?",
        "items": [
          {
            "id": "donate",
            "title": "Donate",
            "body": "Your financial support directly funds our on-ground educational and environmental initiatives. Every contribution, big or small, creates ripples of change.",
            "commitment": "Commitment: One-time or Monthly",
            "buttonLabel": "Make a Donation",
            "imageSrc": "/assets/our-story.jpg",
            "imageAlt": "A basket of fresh produce being handed to a volunteer",
            "icon": "clock",
            "primary": true
          },
          {
            "id": "volunteer",
            "title": "Volunteer",
            "body": "Offer your time and skills to our active projects. From teaching to field work, we need passionate individuals ready to get their hands dirty.",
            "commitment": "Commitment: Flexible, 2-10 hrs/week",
            "buttonLabel": "Join as Volunteer",
            "imageSrc": "/assets/hero-home.jpg",
            "imageAlt": "A volunteer reading with children under a tree",
            "icon": "clock"
          },
          {
            "id": "fundraiser",
            "title": "Start a Fundraiser",
            "body": "Rally your network. Create a personalized campaign for a specific cause, birthday, or milestone to multiply your impact.",
            "commitment": "Commitment: Project-based",
            "buttonLabel": "Start Campaign",
            "imageSrc": "/assets/hero-home.jpg",
            "imageAlt": "A community speaker addressing supporters at an event",
            "icon": "bullhorn"
          }
        ]
      }',
      2
    ),
    (
      'voices',
      '{
        "heading": "Voices of the Movement",
        "body": "Hear from those who have dedicated their time to nurture growth alongside the communities we serve.",
        "quote": "Working with the foundation didn’t just allow me to help others; it grounded me. Seeing the direct impact of our tree-planting drives gave me a sense of purpose I hadn’t found in my corporate life.",
        "authorName": "Priya Sharma",
        "authorRole": "Environmental Volunteer",
        "authorImageSrc": "/assets/our-story.jpg",
        "authorImageAlt": "Priya Sharma"
      }',
      3
    ),
    (
      'faq',
      '{
        "heading": "Common Questions",
        "items": [
          {
            "id": "volunteer-skills",
            "question": "Do I need specific skills to volunteer?",
            "answer": "No. We match volunteers with opportunities based on their time, interests, comfort level, and experience. Training is provided wherever needed."
          },
          {
            "id": "donated-funds",
            "question": "Where do the donated funds go?",
            "answer": "Donations support active education, healthcare, environment, and community programs. Funds are allocated based on current field needs and program priorities."
          }
        ]
      }',
      4
    ),
    (
      'contact',
      '{
        "heading": "Still have questions?",
        "body": "If you have a unique idea for collaboration or need more specific information before taking the leap, our team is here to listen.",
        "buttonLabel": "Contact Us"
      }',
      5
    )
) AS v(section_key, content, sort_order)
WHERE p.slug = 'get-involved'
ON CONFLICT (page_id, section_key) DO NOTHING;
