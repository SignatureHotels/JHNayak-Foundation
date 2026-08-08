export type ContactDetailsSectionContent = {
  heading: string;
  intro: string;
  addressLines: string[];
  phone: string;
  email: string;
  whatsappUrl: string;
  websiteUrl: string;
  shareUrl: string;
  directionsUrl: string;
  mapImageSrc: string;
  mapImageAlt: string;
};

export type ContactPageSections = {
  hero: { heading: string; intro: string };
  details: ContactDetailsSectionContent;
};

export const CONTACT_SECTIONS_DEFAULT: ContactPageSections = {
  hero: {
    heading: 'Get in Touch',
    intro:
      "We'd love to hear from you. Whether you have a question about our programs, want to volunteer, or are interested in partnering with us, our team is ready to connect.",
  },
  details: {
    heading: 'Contact Information',
    intro:
      'Reach out to us directly through any of these channels. We aim to respond within 24 hours.',
    addressLines: [
      '123 Foundation Way, Sector 4',
      'Mumbai, Maharashtra 400001',
      'India',
    ],
    phone: '+91 98765 43210',
    email: 'hello@jhnayakfoundation.org',
    whatsappUrl: '',
    websiteUrl: '',
    shareUrl: '',
    directionsUrl: '',
    mapImageSrc: '/assets/hero-home.jpg',
    mapImageAlt: 'JH Nayak Foundation office surroundings',
  },
};

export function parseContactSections(
  sections: Record<string, unknown> | undefined | null
): ContactPageSections {
  const heroRaw = sections?.hero as Partial<ContactPageSections['hero']> | undefined;
  const detailsRaw = sections?.details as Partial<ContactDetailsSectionContent> | undefined;

  return {
    hero: { ...CONTACT_SECTIONS_DEFAULT.hero, ...heroRaw },
    details: {
      ...CONTACT_SECTIONS_DEFAULT.details,
      ...detailsRaw,
      addressLines: Array.isArray(detailsRaw?.addressLines)
        ? detailsRaw.addressLines.filter(
            (line): line is string => typeof line === 'string'
          )
        : CONTACT_SECTIONS_DEFAULT.details.addressLines,
    },
  };
}
