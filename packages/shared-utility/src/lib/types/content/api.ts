/** API envelope types for CMS content endpoints. */

export type PageContentResponse = {
  slug: string;
  title: string;
  sections: Record<string, unknown>;
  updated_at: string | null;
};

export type UpdatePageContentRequest = {
  title?: string;
  sections: Record<string, unknown>;
};

export type ContentUploadResponse = {
  url: string;
  filename: string;
  mimeType: string;
  size: number;
};
