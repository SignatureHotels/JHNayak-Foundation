/**
 * Stories page section schemas + fallback defaults.
 */

export type StoriesHeroSectionContent = {
  headline: string;
  tagline: string;
};

export type StoryCategory = {
  id: string;
  label: string;
};

export type StoryItem = {
  id: string;
  createdAt?: string;
  categoryId: string;
  title: string;
  excerpt: string;
  location: string;
  imageSrc: string;
  imageAlt: string;
  featured?: boolean;
};

export type StoriesCatalogSectionContent = {
  categories: StoryCategory[];
  stories: StoryItem[];
};

export type StoriesNewsletterSectionContent = {
  heading: string;
  body: string;
  placeholder: string;
  buttonLabel: string;
};

export type StoriesSectionKey = 'hero' | 'catalog' | 'newsletter';

export type StoriesPageSections = {
  hero: StoriesHeroSectionContent;
  catalog: StoriesCatalogSectionContent;
  newsletter: StoriesNewsletterSectionContent;
};

export const STORIES_HERO_SECTION_DEFAULT: StoriesHeroSectionContent = {
  headline: 'Stories of Change',
  tagline:
    'Discover the authentic journeys of individuals and communities rising to new heights through targeted empowerment and nurturing care.',
};

export const STORIES_CATALOG_SECTION_DEFAULT: StoriesCatalogSectionContent = {
  categories: [
    { id: 'education', label: 'Education' },
    { id: 'health', label: 'Health' },
    { id: 'women', label: 'Women' },
    { id: 'youth', label: 'Youth' },
    { id: 'community', label: 'Community' },
  ],
  stories: [
    {
      id: 'maya-journey-to-tech',
      createdAt: '2026-01-05T08:00:00.000Z',
      categoryId: 'education',
      title: "Lighting the Path: Maya's Journey to Tech",
      excerpt:
        'From a small village with limited resources, Maya has emerged as a leading voice in her community, using digital literacy to bridge gaps and mentor younger learners.',
      location: 'Odisha, India',
      imageSrc: '/assets/our-story.jpg',
      imageAlt: 'A student leader standing in a bright learning center',
      featured: true,
    },
    {
      id: 'clinic-beneath-the-trees',
      createdAt: '2026-01-04T08:00:00.000Z',
      categoryId: 'health',
      title: 'A Clinic Beneath the Trees',
      excerpt:
        'Bringing essential maternal care directly to remote areas, ensuring mothers and infants thrive together in supportive environments.',
      location: 'Jharkhand, India',
      imageSrc: '/assets/hero-home.jpg',
      imageAlt: 'A community health worker speaking with families outdoors',
    },
    {
      id: 'weaving-heritage',
      createdAt: '2026-01-03T08:00:00.000Z',
      categoryId: 'community',
      title: 'Weaving Heritage',
      excerpt:
        'Traditional artisans are preserving local craft while building dependable livelihoods through cooperative support and market access.',
      location: 'Assam, India',
      imageSrc: '/assets/our-story.jpg',
      imageAlt: 'An artisan weaving handmade baskets',
    },
    {
      id: 'fields-of-dreams',
      createdAt: '2026-01-02T08:00:00.000Z',
      categoryId: 'youth',
      title: 'Fields of Dreams',
      excerpt:
        'Village sports clubs are helping young people build confidence, discipline, friendship, and a stronger sense of possibility.',
      location: 'Maharashtra, India',
      imageSrc: '/assets/hero-home.jpg',
      imageAlt: 'Youth playing football on a village field',
    },
    {
      id: 'micro-entrepreneurs',
      createdAt: '2026-01-01T08:00:00.000Z',
      categoryId: 'women',
      title: 'The Micro-Entrepreneurs',
      excerpt:
        "Empowering women with seed capital and training to start small businesses, transforming not just their families' economies, but the social fabric of their villages.",
      location: 'Rajasthan, India',
      imageSrc: '/assets/our-story.jpg',
      imageAlt: 'Women entrepreneurs reviewing business records together',
    },
  ],
};

export const STORIES_NEWSLETTER_SECTION_DEFAULT: StoriesNewsletterSectionContent =
  {
    heading: 'Stay Connected',
    body: 'Receive stories of change in your inbox. Join our community of supporters witnessing the impact of nurtured growth.',
    placeholder: 'Your email address',
    buttonLabel: 'Subscribe',
  };

export const STORIES_SECTIONS_DEFAULT: StoriesPageSections = {
  hero: STORIES_HERO_SECTION_DEFAULT,
  catalog: STORIES_CATALOG_SECTION_DEFAULT,
  newsletter: STORIES_NEWSLETTER_SECTION_DEFAULT,
};

export function parseStoriesSections(
  sections: Record<string, unknown> | undefined | null
): StoriesPageSections {
  const hero =
    sections?.hero && typeof sections.hero === 'object'
      ? {
          ...STORIES_HERO_SECTION_DEFAULT,
          ...(sections.hero as StoriesHeroSectionContent),
        }
      : STORIES_HERO_SECTION_DEFAULT;

  const catalogRaw = sections?.catalog as
    | StoriesCatalogSectionContent
    | undefined;
  const catalog =
    catalogRaw &&
    Array.isArray(catalogRaw.categories) &&
    Array.isArray(catalogRaw.stories)
      ? {
          ...STORIES_CATALOG_SECTION_DEFAULT,
          ...catalogRaw,
          categories:
            catalogRaw.categories.length > 0
              ? catalogRaw.categories
              : STORIES_CATALOG_SECTION_DEFAULT.categories,
          stories: catalogRaw.stories,
        }
      : STORIES_CATALOG_SECTION_DEFAULT;

  const newsletter =
    sections?.newsletter && typeof sections.newsletter === 'object'
      ? {
          ...STORIES_NEWSLETTER_SECTION_DEFAULT,
          ...(sections.newsletter as StoriesNewsletterSectionContent),
        }
      : STORIES_NEWSLETTER_SECTION_DEFAULT;

  return { hero, catalog, newsletter };
}
