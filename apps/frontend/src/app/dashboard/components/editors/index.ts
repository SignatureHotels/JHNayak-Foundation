import type { ComponentType } from 'react';
import type { CmsPageSlug } from '@jhnayak-workspace/shared-utility';
import ComingSoonEditor from './ComingSoonEditor';
import AboutEditor from './about';
import GetInvolvedEditor from './get-involved';
import HomeEditor from './home';
import ImpactEditor from './impact';
import ProgramsEditor from './programs';
import StoriesEditor from './stories';
import ContactEditor from './contact';

export type PageEditorComponentProps = {
  pageTitle: string;
  initialSections?: Record<string, unknown>;
};

/**
 * Map CMS slugs → editor components.
 * Add a new entry here when a page becomes editable.
 */
const EDITABLE_EDITORS: Partial<
  Record<CmsPageSlug, ComponentType<PageEditorComponentProps>>
> = {
  home: HomeEditor,
  about: AboutEditor,
  programs: ProgramsEditor,
  impact: ImpactEditor,
  stories: StoriesEditor,
  'get-involved': GetInvolvedEditor,
  contact: ContactEditor,
};

export function getEditablePageEditor(
  slug: CmsPageSlug
): ComponentType<PageEditorComponentProps> | null {
  return EDITABLE_EDITORS[slug] ?? null;
}

export {
  AboutEditor,
  ComingSoonEditor,
  GetInvolvedEditor,
  HomeEditor,
  ImpactEditor,
  ProgramsEditor,
  StoriesEditor,
  ContactEditor,
};
