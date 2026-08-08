/**
 * About page section schemas + fallback defaults.
 */

export type AboutHeroSectionContent = {
  headline: string;
  tagline: string;
  backgroundImage: string;
};

export type AboutOriginStorySectionContent = {
  heading: string;
  paragraphs: string[];
  imageSrc: string;
  imageAlt: string;
};

export type AboutMissionVisionCard = {
  id: string;
  title: string;
  body: string;
  variant: 'light' | 'dark';
  icon: 'target' | 'eye';
};

export type AboutMissionVisionSectionContent = {
  cards: AboutMissionVisionCard[];
};

export type AboutTrusteeRole = 'founder' | 'trustee';

export type AboutTrusteeMember = {
  id: string;
  name: string;
  role: AboutTrusteeRole;
  title: string;
  bio: string;
  imageSrc: string;
  imageAlt: string;
};

export type AboutTrusteesSectionContent = {
  eyebrow: string;
  heading: string;
  subheading: string;
  members: AboutTrusteeMember[];
};

export type AboutSectionKey =
  | 'hero'
  | 'origin_story'
  | 'mission_vision'
  | 'trustees';

export type AboutPageSections = {
  hero: AboutHeroSectionContent;
  origin_story: AboutOriginStorySectionContent;
  mission_vision: AboutMissionVisionSectionContent;
  trustees: AboutTrusteesSectionContent;
};

export const ABOUT_HERO_SECTION_DEFAULT: AboutHeroSectionContent = {
  headline: 'About JH Nayak Foundation',
  tagline:
    'Bridging traditional values with modern philanthropic efficiency to create sustainable community impact.',
  backgroundImage: '/assets/hero-home.jpg',
};

export const ABOUT_ORIGIN_STORY_SECTION_DEFAULT: AboutOriginStorySectionContent =
{
  heading: 'Our Origin Story',
  paragraphs: [
    'Founded on the belief that genuine growth springs from nurtured communities, the JH Nayak Foundation began as a small initiative in rural landscapes. We recognized a profound disconnect between traditional wisdom and modern resources.',
    "Our journey has always been about empathetic action. By listening first, we have built a foundation that doesn't just offer aid, but cultivates self-reliance, ensuring that every seed planted has the strength to weather tomorrow's storms.",
  ],
  imageSrc: '/assets/our-story.jpg',
  imageAlt:
    'Community members gathered outdoors in a rural village discussion',
};

export const ABOUT_MISSION_VISION_SECTION_DEFAULT: AboutMissionVisionSectionContent =
{
  cards: [
    {
      id: 'mission',
      title: 'Our Mission',
      body: 'To empower underserved communities through sustainable initiatives in education, healthcare, and livelihood, bridging the gap between potential and opportunity with steadfast dedication.',
      variant: 'light',
      icon: 'target',
    },
    {
      id: 'vision',
      title: 'Our Vision',
      body: 'A world where equitable access to resources is a fundamental reality, allowing every individual to thrive within a nurturing, self-sustaining community landscape.',
      variant: 'dark',
      icon: 'eye',
    },
  ],
};

export const ABOUT_TRUSTEES_SECTION_DEFAULT: AboutTrusteesSectionContent = {
  eyebrow: 'Leadership',
  heading: 'Founder & Trustees',
  subheading:
    'Guided by purpose and grounded in community, our leadership team steers the foundation with integrity and long-term vision.',
  members: [
    {
      id: 'founder',
      name: 'JH Nayak',
      role: 'founder',
      title: 'Founder & Chairman',
      bio: 'The visionary behind JH Nayak Foundation, dedicated to bridging traditional community values with modern philanthropic practice to create lasting change across rural India.',
      imageSrc: '/assets/profile-placeholder.png',
      imageAlt: 'Portrait of JH Nayak, Founder & Chairman',
    },
    {
      id: 'trustee-1',
      name: 'Priya Sharma',
      role: 'trustee',
      title: 'Board Trustee',
      bio: 'Brings deep experience in education and community development, helping shape programs that reach families and students where support matters most.',
      imageSrc: '/assets/profile-placeholder.png',
      imageAlt: 'Portrait of Priya Sharma, Board Trustee',
    },
    {
      id: 'trustee-2',
      name: 'Rajesh Kumar',
      role: 'trustee',
      title: 'Board Trustee',
      bio: 'Focuses on operational excellence and transparent governance, ensuring every initiative is accountable, sustainable, and aligned with our mission.',
      imageSrc: '/assets/profile-placeholder.png',
      imageAlt: 'Portrait of Rajesh Kumar, Board Trustee',
    },
  ],
};

export const ABOUT_SECTIONS_DEFAULT: AboutPageSections = {
  hero: ABOUT_HERO_SECTION_DEFAULT,
  origin_story: ABOUT_ORIGIN_STORY_SECTION_DEFAULT,
  mission_vision: ABOUT_MISSION_VISION_SECTION_DEFAULT,
  trustees: ABOUT_TRUSTEES_SECTION_DEFAULT,
};

export function parseAboutSections(
  sections: Record<string, unknown> | undefined | null
): AboutPageSections {
  const hero =
    sections?.hero && typeof sections.hero === 'object'
      ? {
        ...ABOUT_HERO_SECTION_DEFAULT,
        ...(sections.hero as AboutHeroSectionContent),
      }
      : ABOUT_HERO_SECTION_DEFAULT;

  const originRaw = sections?.origin_story as
    | AboutOriginStorySectionContent
    | undefined;
  const origin_story =
    originRaw && Array.isArray(originRaw.paragraphs)
      ? {
        ...ABOUT_ORIGIN_STORY_SECTION_DEFAULT,
        ...originRaw,
        paragraphs:
          originRaw.paragraphs.length > 0
            ? originRaw.paragraphs
            : ABOUT_ORIGIN_STORY_SECTION_DEFAULT.paragraphs,
      }
      : ABOUT_ORIGIN_STORY_SECTION_DEFAULT;

  const missionRaw = sections?.mission_vision as
    | AboutMissionVisionSectionContent
    | undefined;
  const mission_vision =
    missionRaw && Array.isArray(missionRaw.cards) && missionRaw.cards.length > 0
      ? {
        cards: missionRaw.cards.map((card, index) => ({
          ...ABOUT_MISSION_VISION_SECTION_DEFAULT.cards[
          Math.min(
            index,
            ABOUT_MISSION_VISION_SECTION_DEFAULT.cards.length - 1
          )
          ],
          ...card,
        })),
      }
      : ABOUT_MISSION_VISION_SECTION_DEFAULT;

  const trusteesRaw = sections?.trustees as AboutTrusteesSectionContent | undefined;
  const trustees =
    trusteesRaw && Array.isArray(trusteesRaw.members) && trusteesRaw.members.length > 0
      ? {
          ...ABOUT_TRUSTEES_SECTION_DEFAULT,
          ...trusteesRaw,
          members: trusteesRaw.members.map((member, index) => ({
            ...ABOUT_TRUSTEES_SECTION_DEFAULT.members[
              Math.min(index, ABOUT_TRUSTEES_SECTION_DEFAULT.members.length - 1)
            ],
            ...member,
          })),
        }
      : ABOUT_TRUSTEES_SECTION_DEFAULT;

  return { hero, origin_story, mission_vision, trustees };
}
