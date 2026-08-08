/**
 * CMS page registry — single source of truth for backend + frontend.
 * Add a new page here when introducing a new public/CMS page.
 */

export const CMS_PAGE_SLUGS = [
  'home',
  'about',
  'programs',
  'impact',
  'stories',
  'get-involved',
  'contact',
  'donation',
] as const;

export type CmsPageSlug = (typeof CMS_PAGE_SLUGS)[number];

export type CmsPageDefinition = {
  slug: CmsPageSlug;
  title: string;
  /** When true, dashboard shows a real editor for this slug. */
  editable: boolean;
};

export const CMS_PAGES: readonly CmsPageDefinition[] = [
  { slug: 'home', title: 'Home', editable: true },
  { slug: 'about', title: 'About', editable: true },
  { slug: 'programs', title: 'Programs', editable: true },
  { slug: 'impact', title: 'Impact', editable: true },
  { slug: 'stories', title: 'Stories', editable: true },
  { slug: 'get-involved', title: 'Get Involved', editable: true },
  { slug: 'contact', title: 'Contact', editable: true },
  { slug: 'donation', title: 'Donation', editable: true },
] as const;

export const isCmsPageSlug = (value: string): value is CmsPageSlug =>
  (CMS_PAGE_SLUGS as readonly string[]).includes(value);

export const getCmsPage = (slug: string): CmsPageDefinition | undefined =>
  CMS_PAGES.find((page) => page.slug === slug);
