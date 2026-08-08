-- Seed About page trustees section.
-- Applied by: yarn backend:migrate

INSERT INTO public.page_sections (page_id, section_key, content, sort_order)
SELECT p.id, v.section_key, v.content::jsonb, v.sort_order
FROM public.pages p
CROSS JOIN (
  VALUES
    (
      'trustees',
      '{
        "eyebrow": "Leadership",
        "heading": "Founder & Trustees",
        "subheading": "Guided by purpose and grounded in community, our leadership team steers the foundation with integrity and long-term vision.",
        "members": [
          {
            "id": "founder",
            "name": "JH Nayak",
            "role": "founder",
            "title": "Founder & Chairman",
            "bio": "The visionary behind JH Nayak Foundation, dedicated to bridging traditional community values with modern philanthropic practice to create lasting change across rural India.",
            "imageSrc": "/assets/profile-placeholder.png",
            "imageAlt": "Portrait of JH Nayak, Founder & Chairman"
          },
          {
            "id": "trustee-1",
            "name": "Priya Sharma",
            "role": "trustee",
            "title": "Board Trustee",
            "bio": "Brings deep experience in education and community development, helping shape programs that reach families and students where support matters most.",
            "imageSrc": "/assets/profile-placeholder.png",
            "imageAlt": "Portrait of Priya Sharma, Board Trustee"
          },
          {
            "id": "trustee-2",
            "name": "Rajesh Kumar",
            "role": "trustee",
            "title": "Board Trustee",
            "bio": "Focuses on operational excellence and transparent governance, ensuring every initiative is accountable, sustainable, and aligned with our mission.",
            "imageSrc": "/assets/profile-placeholder.png",
            "imageAlt": "Portrait of Rajesh Kumar, Board Trustee"
          }
        ]
      }',
      4
    )
) AS v(section_key, content, sort_order)
WHERE p.slug = 'about'
ON CONFLICT (page_id, section_key) DO NOTHING;
