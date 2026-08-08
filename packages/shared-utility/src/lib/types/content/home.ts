/**
 * Home page section schemas + fallback defaults.
 * Used by public HomePage, dashboard HomeEditor, and seed alignment.
 */

export type HeroCtaVariant = 'primary' | 'secondary';

export type HeroCta = {
  id: string;
  label: string;
  path: string;
  variant: HeroCtaVariant;
};

export type HeroMediaType = 'image' | 'video';

export type HeroSlide = {
  id: string;
  headline: string;
  mediaType: HeroMediaType;
  mediaSrc: string;
  mediaAlt: string;
  posterSrc?: string;
  durationMs: number;
  ctas: HeroCta[];
};

export type HeroSectionContent = {
  headline: string;
  backgroundImage: string;
  ctas: HeroCta[];
  slides: HeroSlide[];
};

export type CountingItem = {
  id: string;
  value: string;
  label: string;
};

export type CountingsSectionContent = {
  items: CountingItem[];
};

export type OurStorySectionContent = {
  eyebrow: string;
  heading: string;
  body: string;
  quote: string;
  ctaLabel: string;
  ctaPath: string;
  imageSrc: string;
  imageAlt: string;
};

export type HomeSectionKey = 'hero' | 'countings' | 'our_story';

export type HomePageSections = {
  hero: HeroSectionContent;
  countings: CountingsSectionContent;
  our_story: OurStorySectionContent;
};

export const HERO_SECTION_DEFAULT: HeroSectionContent = {
  headline:
    'Together, we can build a future where everyone has a chance to thrive.',
  backgroundImage: '/assets/hero-home.jpg',
  ctas: [
    {
      id: 'support-mission',
      label: 'Support Our Mission',
      path: '/get-involved/donate',
      variant: 'primary',
    },
    {
      id: 'see-impact',
      label: 'See Our Impact',
      path: '/impact',
      variant: 'secondary',
    },
  ],
  slides: [
    {
      id: 'home-hero-1',
      headline:
        'Together, we can build a future where everyone has a chance to thrive.',
      mediaType: 'image',
      mediaSrc: '/assets/hero-home.jpg',
      mediaAlt: 'Hands gathered together in support of a shared mission',
      durationMs: 6500,
      ctas: [
        {
          id: 'support-mission',
          label: 'Support Our Mission',
          path: '/get-involved/donate',
          variant: 'primary',
        },
        {
          id: 'see-impact',
          label: 'See Our Impact',
          path: '/impact',
          variant: 'secondary',
        },
      ],
    },
  ],
};

export const COUNTINGS_SECTION_DEFAULT: CountingsSectionContent = {
  items: [
    {
      id: 'lives-supported',
      value: '2.5M+',
      label: 'Lives Supported',
    },
    {
      id: 'villages-reached',
      value: '1,200',
      label: 'Villages Reached',
    },
    {
      id: 'active-volunteers',
      value: '15k',
      label: 'Active Volunteers',
    },
    {
      id: 'completed-projects',
      value: '450+',
      label: 'Completed Projects',
    },
  ],
};

export const OUR_STORY_SECTION_DEFAULT: OurStorySectionContent = {
  eyebrow: 'Our Story',
  heading: 'Bridging traditional values with modern philanthropic efficiency.',
  body: 'Rooted in deep empathy and a commitment to sustained growth, the JH Nayak Foundation works across rural India to nurture potential. We believe that true empowerment comes from providing the right tools, education, and healthcare access to communities that have been historically overlooked.',
  quote:
    'Our mission is to cultivate environments where every individual has the resources to grow, contribute, and lead with dignity.',
  ctaLabel: 'Know Our Story',
  ctaPath: '/about',
  imageSrc: '/assets/our-story.jpg',
  imageAlt:
    'An elder and a young student sharing a warm moment outdoors in a rural community',
};

export const HOME_SECTIONS_DEFAULT: HomePageSections = {
  hero: HERO_SECTION_DEFAULT,
  countings: COUNTINGS_SECTION_DEFAULT,
  our_story: OUR_STORY_SECTION_DEFAULT,
};

const isHeroMediaType = (value: unknown): value is HeroMediaType =>
  value === 'image' || value === 'video';

const normalizeHeroCtas = (value: unknown): HeroCta[] => {
  if (!Array.isArray(value)) return HERO_SECTION_DEFAULT.ctas;

  const ctas = value
    .map((cta, index) => {
      if (!cta || typeof cta !== 'object') return null;
      const raw = cta as Partial<HeroCta>;
      return {
        id:
          typeof raw.id === 'string' && raw.id.trim()
            ? raw.id
            : `hero-cta-${index + 1}`,
        label:
          typeof raw.label === 'string' && raw.label.trim()
            ? raw.label
            : HERO_SECTION_DEFAULT.ctas[index]?.label ?? 'Learn More',
        path:
          typeof raw.path === 'string' && raw.path.trim()
            ? raw.path
            : HERO_SECTION_DEFAULT.ctas[index]?.path ?? '/',
        variant: raw.variant === 'secondary' ? 'secondary' : 'primary',
      };
    })
    .filter((cta): cta is HeroCta => Boolean(cta));

  return ctas.length ? ctas : HERO_SECTION_DEFAULT.ctas;
};

const normalizeHeroSlides = (
  hero: Partial<HeroSectionContent>
): HeroSlide[] => {
  const rawSlides = Array.isArray(hero.slides) ? hero.slides : [];
  const slides = rawSlides
    .map((slide, index): HeroSlide | null => {
      if (!slide || typeof slide !== 'object') return null;
      const raw = slide as Partial<HeroSlide>;
      const mediaSrc =
        typeof raw.mediaSrc === 'string' && raw.mediaSrc.trim()
          ? raw.mediaSrc
          : typeof hero.backgroundImage === 'string'
          ? hero.backgroundImage
          : HERO_SECTION_DEFAULT.backgroundImage;

      const normalizedSlide: HeroSlide = {
        id:
          typeof raw.id === 'string' && raw.id.trim()
            ? raw.id
            : `home-hero-${index + 1}`,
        headline:
          typeof raw.headline === 'string' && raw.headline.trim()
            ? raw.headline
            : hero.headline ?? HERO_SECTION_DEFAULT.headline,
        mediaType: isHeroMediaType(raw.mediaType) ? raw.mediaType : 'image',
        mediaSrc,
        mediaAlt:
          typeof raw.mediaAlt === 'string'
            ? raw.mediaAlt
            : 'JH Nayak Foundation community work',
        durationMs:
          typeof raw.durationMs === 'number' && raw.durationMs >= 3000
            ? raw.durationMs
            : 6500,
        ctas: normalizeHeroCtas(raw.ctas ?? hero.ctas),
      };

      if (typeof raw.posterSrc === 'string' && raw.posterSrc.trim()) {
        normalizedSlide.posterSrc = raw.posterSrc;
      }

      return normalizedSlide;
    })
    .filter((slide): slide is HeroSlide => Boolean(slide));

  if (slides.length) return slides;

  return [
    {
      ...HERO_SECTION_DEFAULT.slides[0],
      headline: hero.headline ?? HERO_SECTION_DEFAULT.headline,
      mediaSrc: hero.backgroundImage ?? HERO_SECTION_DEFAULT.backgroundImage,
      ctas: normalizeHeroCtas(hero.ctas),
    },
  ];
};

const normalizeHeroSection = (value: unknown): HeroSectionContent => {
  const raw =
    value && typeof value === 'object'
      ? ({
          ...HERO_SECTION_DEFAULT,
          ...(value as Partial<HeroSectionContent>),
        } as Partial<HeroSectionContent>)
      : HERO_SECTION_DEFAULT;
  const slides = normalizeHeroSlides(raw);
  const firstSlide = slides[0] ?? HERO_SECTION_DEFAULT.slides[0];

  return {
    ...HERO_SECTION_DEFAULT,
    ...raw,
    headline: firstSlide.headline,
    backgroundImage: firstSlide.mediaSrc,
    ctas: firstSlide.ctas,
    slides,
  };
};

export function parseHomeSections(
  sections: Record<string, unknown> | undefined | null
): HomePageSections {
  const hero = normalizeHeroSection(sections?.hero);

  const countingsRaw = sections?.countings as
    | CountingsSectionContent
    | undefined;
  const countings =
    countingsRaw && Array.isArray(countingsRaw.items)
      ? countingsRaw
      : COUNTINGS_SECTION_DEFAULT;

  const ourStory =
    sections?.our_story && typeof sections.our_story === 'object'
      ? {
          ...OUR_STORY_SECTION_DEFAULT,
          ...(sections.our_story as OurStorySectionContent),
        }
      : OUR_STORY_SECTION_DEFAULT;

  return { hero, countings, our_story: ourStory };
}
