/**
 * Impact page section schemas + fallback defaults.
 */

export type ImpactIntroSectionContent = {
  headline: string;
  body: string;
  imageSrc: string;
  imageAlt: string;
};

export type ImpactQuoteSectionContent = {
  quote: string;
  attribution: string;
};

export type ImpactSectionKey = 'intro' | 'quote';

export type ImpactPageSections = {
  intro: ImpactIntroSectionContent;
  quote: ImpactQuoteSectionContent;
};

export const IMPACT_INTRO_SECTION_DEFAULT: ImpactIntroSectionContent = {
  headline: 'Change that can be seen, measured and felt',
  body: 'At JH Nayak Foundation, we believe in transparent, impactful change. Our programs are designed not just to provide relief, but to foster long-term sustainable growth across communities in India. Explore our measurable outcomes and the human stories behind them.',
  imageSrc: '/assets/our-story.jpg',
  imageAlt: 'Community members working together on rural development',
};

export const IMPACT_QUOTE_SECTION_DEFAULT: ImpactQuoteSectionContent = {
  quote:
    'Real impact is not a number alone; it is dignity restored, opportunity opened, and communities moving forward together.',
  attribution: 'JH Nayak Foundation',
};

export const IMPACT_SECTIONS_DEFAULT: ImpactPageSections = {
  intro: IMPACT_INTRO_SECTION_DEFAULT,
  quote: IMPACT_QUOTE_SECTION_DEFAULT,
};

export function parseImpactSections(
  sections: Record<string, unknown> | undefined | null
): ImpactPageSections {
  const intro =
    sections?.intro && typeof sections.intro === 'object'
      ? {
          ...IMPACT_INTRO_SECTION_DEFAULT,
          ...(sections.intro as ImpactIntroSectionContent),
        }
      : IMPACT_INTRO_SECTION_DEFAULT;
  const quote =
    sections?.quote && typeof sections.quote === 'object'
      ? {
          ...IMPACT_QUOTE_SECTION_DEFAULT,
          ...(sections.quote as ImpactQuoteSectionContent),
        }
      : IMPACT_QUOTE_SECTION_DEFAULT;

  return { intro, quote };
}
