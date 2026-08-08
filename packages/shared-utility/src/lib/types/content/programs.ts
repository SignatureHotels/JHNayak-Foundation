/**
 * Programs page section schemas + fallback defaults.
 */

export type ProgramsHeroSectionContent = {
  headline: string;
  tagline: string;
  backgroundImage: string;
};

export type ProgramCategory = {
  id: string;
  label: string;
};

export type ProgramItem = {
  id: string;
  createdAt?: string;
  categoryId: string;
  title: string;
  summary: string;
  location: string;
  impactLabel: string;
  imageSrc: string;
  imageAlt: string;
};

export type ProgramsCatalogSectionContent = {
  eyebrow: string;
  heading: string;
  categories: ProgramCategory[];
  programs: ProgramItem[];
};

export type ProgramsSectionKey = 'hero' | 'catalog';

export type ProgramsPageSections = {
  hero: ProgramsHeroSectionContent;
  catalog: ProgramsCatalogSectionContent;
};

export const PROGRAMS_HERO_SECTION_DEFAULT: ProgramsHeroSectionContent = {
  headline: 'Solutions designed around real community needs.',
  tagline:
    'We believe in nurtured growth. Our programs bridge traditional values with modern efficiency to create lasting impact.',
  backgroundImage: '/assets/our-story.jpg',
};

export const PROGRAMS_CATALOG_SECTION_DEFAULT: ProgramsCatalogSectionContent = {
  eyebrow: 'Filter Programs',
  heading: 'Our Programs',
  categories: [
    { id: 'education', label: 'Education' },
    { id: 'healthcare', label: 'Healthcare' },
    { id: 'women', label: 'Women' },
    { id: 'youth', label: 'Youth' },
    { id: 'rural-development', label: 'Rural Development' },
    { id: 'environment', label: 'Environment' },
  ],
  programs: [
    {
      id: 'vidyaloka-initiative',
      categoryId: 'education',
      title: 'Vidyaloka Initiative',
      summary:
        'Providing foundational literacy and numeracy resources to underserved rural schools, empowering the next generation.',
      location: 'Karnataka Region',
      impactLabel: '12,000+ Students Reached',
      imageSrc: '/assets/our-story.jpg',
      imageAlt: 'Students reading together in a classroom',
    },
    {
      id: 'digital-learning-labs',
      categoryId: 'education',
      title: 'Digital Learning Labs',
      summary:
        'Creating technology-enabled learning rooms with guided digital lessons, teacher support, and after-school practice.',
      location: 'North Karnataka',
      impactLabel: '80 Learning Labs Active',
      imageSrc: '/assets/hero-home.jpg',
      imageAlt: 'Children learning with digital classroom resources',
    },
    {
      id: 'mobile-arogya',
      categoryId: 'healthcare',
      title: 'Mobile Arogya',
      summary:
        'Deploying fully-equipped mobile clinics to remote villages ensuring consistent primary and preventative care.',
      location: 'Multiple Districts',
      impactLabel: '45 Clinics Conducted Weekly',
      imageSrc: '/assets/hero-home.jpg',
      imageAlt: 'Mobile healthcare team serving a rural community',
    },
    {
      id: 'swasthya-seva-camps',
      categoryId: 'healthcare',
      title: 'Swasthya Seva Camps',
      summary:
        'Organizing preventive health camps for screenings, maternal care, nutrition awareness, and specialist referrals.',
      location: 'Rural Health Blocks',
      impactLabel: '18,000+ Screenings Completed',
      imageSrc: '/assets/our-story.jpg',
      imageAlt: 'Community members receiving health screenings',
    },
    {
      id: 'shakti-artisan-collective',
      categoryId: 'women',
      title: 'Shakti Artisan Collective',
      summary:
        'Supporting women-led cooperatives by providing skills training, market access, and sustainable income pathways.',
      location: 'Odisha Cluster',
      impactLabel: '500+ Women Entrepreneurs',
      imageSrc: '/assets/our-story.jpg',
      imageAlt: 'Women artisans working together',
    },
    {
      id: 'sakhi-livelihood-circles',
      categoryId: 'women',
      title: 'Sakhi Livelihood Circles',
      summary:
        'Helping women build savings groups, micro-enterprises, and reliable access to mentoring and local markets.',
      location: 'Odisha and Karnataka',
      impactLabel: '120 Self-Help Groups Supported',
      imageSrc: '/assets/hero-home.jpg',
      imageAlt: 'Women entrepreneurs meeting in a community workspace',
    },
    {
      id: 'yuva-skill-bridge',
      categoryId: 'youth',
      title: 'Yuva Skill Bridge',
      summary:
        'Preparing rural youth for dignified work through career counselling, vocational training, and placement support.',
      location: 'Hubli-Dharwad Belt',
      impactLabel: '2,400 Youth Trained',
      imageSrc: '/assets/our-story.jpg',
      imageAlt: 'Young people participating in a skills workshop',
    },
    {
      id: 'sports-for-growth',
      categoryId: 'youth',
      title: 'Sports for Growth',
      summary:
        'Using structured sports clubs to build confidence, teamwork, leadership, and healthy habits among adolescents.',
      location: 'Village School Clusters',
      impactLabel: '65 Youth Clubs Running',
      imageSrc: '/assets/hero-home.jpg',
      imageAlt: 'Rural youth playing together outdoors',
    },
    {
      id: 'grama-vikas-fellowship',
      categoryId: 'rural-development',
      title: 'Grama Vikas Fellowship',
      summary:
        'Training local fellows to coordinate village development plans, public services, and community-led action.',
      location: 'Belagavi Region',
      impactLabel: '40 Village Fellows Placed',
      imageSrc: '/assets/our-story.jpg',
      imageAlt: 'Community volunteers planning village development',
    },
    {
      id: 'water-and-sanitation-access',
      categoryId: 'rural-development',
      title: 'Water & Sanitation Access',
      summary:
        'Improving drinking water access, sanitation awareness, and maintenance systems for underserved settlements.',
      location: 'Drought-Prone Villages',
      impactLabel: '95 Water Points Restored',
      imageSrc: '/assets/hero-home.jpg',
      imageAlt: 'Village water access and sanitation work',
    },
    {
      id: 'green-village-drive',
      categoryId: 'environment',
      title: 'Green Village Drive',
      summary:
        'Restoring local ecosystems through tree planting, school eco-clubs, and community stewardship of common land.',
      location: 'Western Ghats Foothills',
      impactLabel: '35,000 Saplings Planted',
      imageSrc: '/assets/our-story.jpg',
      imageAlt: 'Community members planting trees',
    },
    {
      id: 'clean-energy-kitchens',
      categoryId: 'environment',
      title: 'Clean Energy Kitchens',
      summary:
        'Supporting cleaner cooking solutions that reduce indoor smoke, fuel burden, and environmental stress.',
      location: 'Remote Hamlets',
      impactLabel: '1,800 Households Reached',
      imageSrc: '/assets/hero-home.jpg',
      imageAlt: 'Clean cooking and household energy program',
    },
  ],
};

export const PROGRAMS_SECTIONS_DEFAULT: ProgramsPageSections = {
  hero: PROGRAMS_HERO_SECTION_DEFAULT,
  catalog: PROGRAMS_CATALOG_SECTION_DEFAULT,
};

export function parseProgramsSections(
  sections: Record<string, unknown> | undefined | null
): ProgramsPageSections {
  const hero =
    sections?.hero && typeof sections.hero === 'object'
      ? {
          ...PROGRAMS_HERO_SECTION_DEFAULT,
          ...(sections.hero as ProgramsHeroSectionContent),
        }
      : PROGRAMS_HERO_SECTION_DEFAULT;

  const catalogRaw = sections?.catalog as
    | ProgramsCatalogSectionContent
    | undefined;
  const catalog =
    catalogRaw &&
    Array.isArray(catalogRaw.categories) &&
    Array.isArray(catalogRaw.programs)
      ? {
          ...PROGRAMS_CATALOG_SECTION_DEFAULT,
          ...catalogRaw,
          categories:
            catalogRaw.categories.length > 0
              ? catalogRaw.categories
              : PROGRAMS_CATALOG_SECTION_DEFAULT.categories,
          programs: catalogRaw.programs,
        }
      : PROGRAMS_CATALOG_SECTION_DEFAULT;

  return { hero, catalog };
}
