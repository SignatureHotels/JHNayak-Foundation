/**
 * Get Involved page section schemas + fallback defaults.
 */

export type GetInvolvedHeroSectionContent = {
  headline: string;
  body: string;
  imageSrc: string;
  imageAlt: string;
};

export type ContributionItem = {
  id: string;
  title: string;
  body: string;
  commitment: string;
  buttonLabel: string;
  imageSrc: string;
  imageAlt: string;
  icon: 'clock' | 'handshake' | 'bullhorn';
  primary?: boolean;
};

export type GetInvolvedContributionsSectionContent = {
  heading: string;
  items: ContributionItem[];
};

export type GetInvolvedVoicesSectionContent = {
  heading: string;
  body: string;
  quote: string;
  authorName: string;
  authorRole: string;
  authorImageSrc: string;
  authorImageAlt: string;
};

export type FaqItem = {
  id: string;
  question: string;
  answer: string;
};

export type GetInvolvedFaqSectionContent = {
  heading: string;
  items: FaqItem[];
};

export type GetInvolvedContactSectionContent = {
  heading: string;
  body: string;
  buttonLabel: string;
};

export type GetInvolvedSectionKey =
  | 'hero'
  | 'contributions'
  | 'voices'
  | 'faq'
  | 'contact';

export type GetInvolvedPageSections = {
  hero: GetInvolvedHeroSectionContent;
  contributions: GetInvolvedContributionsSectionContent;
  voices: GetInvolvedVoicesSectionContent;
  faq: GetInvolvedFaqSectionContent;
  contact: GetInvolvedContactSectionContent;
};

export const GET_INVOLVED_HERO_SECTION_DEFAULT: GetInvolvedHeroSectionContent =
  {
    headline: 'There is a place for everyone in this movement.',
    body: 'Whether you have time to spare, resources to share, or a voice to amplify our cause, your contribution matters. Join us in cultivating sustainable change across communities.',
    imageSrc: '/assets/our-story.jpg',
    imageAlt: 'Community members and volunteers planting together',
  };

export const GET_INVOLVED_CONTRIBUTIONS_SECTION_DEFAULT: GetInvolvedContributionsSectionContent =
  {
    heading: 'How Will You Contribute?',
    items: [
      {
        id: 'donate',
        title: 'Donate',
        body: 'Your financial support directly funds our on-ground educational and environmental initiatives. Every contribution, big or small, creates ripples of change.',
        commitment: 'Commitment: One-time or Monthly',
        buttonLabel: 'Make a Donation',
        imageSrc: '/assets/our-story.jpg',
        imageAlt: 'A basket of fresh produce being handed to a volunteer',
        icon: 'clock',
        primary: true,
      },
      {
        id: 'volunteer',
        title: 'Volunteer',
        body: 'Offer your time and skills to our active projects. From teaching to field work, we need passionate individuals ready to get their hands dirty.',
        commitment: 'Commitment: Flexible, 2-10 hrs/week',
        buttonLabel: 'Join as Volunteer',
        imageSrc: '/assets/hero-home.jpg',
        imageAlt: 'A volunteer reading with children under a tree',
        icon: 'clock',
      },
      {
        id: 'fundraiser',
        title: 'Start a Fundraiser',
        body: 'Rally your network. Create a personalized campaign for a specific cause, birthday, or milestone to multiply your impact.',
        commitment: 'Commitment: Project-based',
        buttonLabel: 'Start Campaign',
        imageSrc: '/assets/hero-home.jpg',
        imageAlt: 'A community speaker addressing supporters at an event',
        icon: 'bullhorn',
      },
    ],
  };

export const GET_INVOLVED_VOICES_SECTION_DEFAULT: GetInvolvedVoicesSectionContent =
  {
    heading: 'Voices of the Movement',
    body: 'Hear from those who have dedicated their time to nurture growth alongside the communities we serve.',
    quote:
      'Working with the foundation didn’t just allow me to help others; it grounded me. Seeing the direct impact of our tree-planting drives gave me a sense of purpose I hadn’t found in my corporate life.',
    authorName: 'Priya Sharma',
    authorRole: 'Environmental Volunteer',
    authorImageSrc: '/assets/our-story.jpg',
    authorImageAlt: 'Priya Sharma',
  };

export const GET_INVOLVED_FAQ_SECTION_DEFAULT: GetInvolvedFaqSectionContent = {
  heading: 'Common Questions',
  items: [
    {
      id: 'volunteer-skills',
      question: 'Do I need specific skills to volunteer?',
      answer:
        'No. We match volunteers with opportunities based on their time, interests, comfort level, and experience. Training is provided wherever needed.',
    },
    {
      id: 'donated-funds',
      question: 'Where do the donated funds go?',
      answer:
        'Donations support active education, healthcare, environment, and community programs. Funds are allocated based on current field needs and program priorities.',
    },
  ],
};

export const GET_INVOLVED_CONTACT_SECTION_DEFAULT: GetInvolvedContactSectionContent =
  {
    heading: 'Still have questions?',
    body: 'If you have a unique idea for collaboration or need more specific information before taking the leap, our team is here to listen.',
    buttonLabel: 'Contact Us',
  };

export const GET_INVOLVED_SECTIONS_DEFAULT: GetInvolvedPageSections = {
  hero: GET_INVOLVED_HERO_SECTION_DEFAULT,
  contributions: GET_INVOLVED_CONTRIBUTIONS_SECTION_DEFAULT,
  voices: GET_INVOLVED_VOICES_SECTION_DEFAULT,
  faq: GET_INVOLVED_FAQ_SECTION_DEFAULT,
  contact: GET_INVOLVED_CONTACT_SECTION_DEFAULT,
};

export function parseGetInvolvedSections(
  sections: Record<string, unknown> | undefined | null
): GetInvolvedPageSections {
  const hero =
    sections?.hero && typeof sections.hero === 'object'
      ? {
          ...GET_INVOLVED_HERO_SECTION_DEFAULT,
          ...(sections.hero as GetInvolvedHeroSectionContent),
        }
      : GET_INVOLVED_HERO_SECTION_DEFAULT;

  const contributionsRaw = sections?.contributions as
    | GetInvolvedContributionsSectionContent
    | undefined;
  const contributions =
    contributionsRaw && Array.isArray(contributionsRaw.items)
      ? {
          ...GET_INVOLVED_CONTRIBUTIONS_SECTION_DEFAULT,
          ...contributionsRaw,
          items:
            contributionsRaw.items.length > 0
              ? contributionsRaw.items.filter((item) => item.id !== 'partner')
              : GET_INVOLVED_CONTRIBUTIONS_SECTION_DEFAULT.items,
        }
      : GET_INVOLVED_CONTRIBUTIONS_SECTION_DEFAULT;

  const voices =
    sections?.voices && typeof sections.voices === 'object'
      ? {
          ...GET_INVOLVED_VOICES_SECTION_DEFAULT,
          ...(sections.voices as GetInvolvedVoicesSectionContent),
        }
      : GET_INVOLVED_VOICES_SECTION_DEFAULT;

  const faqRaw = sections?.faq as GetInvolvedFaqSectionContent | undefined;
  const faq =
    faqRaw && Array.isArray(faqRaw.items)
      ? {
          ...GET_INVOLVED_FAQ_SECTION_DEFAULT,
          ...faqRaw,
          items:
            faqRaw.items.length > 0
              ? faqRaw.items.filter((item) => item.id !== 'company-sponsor')
              : GET_INVOLVED_FAQ_SECTION_DEFAULT.items,
        }
      : GET_INVOLVED_FAQ_SECTION_DEFAULT;

  const contact =
    sections?.contact && typeof sections.contact === 'object'
      ? {
          ...GET_INVOLVED_CONTACT_SECTION_DEFAULT,
          ...(sections.contact as GetInvolvedContactSectionContent),
        }
      : GET_INVOLVED_CONTACT_SECTION_DEFAULT;

  return { hero, contributions, voices, faq, contact };
}
