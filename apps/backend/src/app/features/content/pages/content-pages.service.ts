import { BadRequestException, Injectable } from '@nestjs/common';
import {
  CMS_PAGE_SLUGS,
  getCmsPage,
  isCmsPageSlug,
  type PageContentResponse,
  type UpdatePageContentRequest,
} from '@jhnayak-workspace/shared-utility';
import { QueryEngine } from '../../../common/query-engine';

type PageRow = {
  id: number;
  slug: string;
  title: string;
  updated_at: Date | string;
};

type SectionRow = {
  section_key: string;
  content: unknown;
  sort_order: number;
};

const ALLOWED_SLUGS = new Set<string>(CMS_PAGE_SLUGS);

@Injectable()
export class ContentPagesService {
  constructor(private readonly queryEngine: QueryEngine) {}

  async getPageBySlug(slug: string): Promise<PageContentResponse> {
    this.assertSlug(slug);
    const page = await this.ensurePageBySlug(slug);

    const sectionsResult = await this.queryEngine.executeSql`
      SELECT section_key, content, sort_order
      FROM public.page_sections
      WHERE page_id = ${page.id}
      ORDER BY sort_order ASC, id ASC
    `;

    const sections: Record<string, unknown> = {};
    for (const row of sectionsResult.rows as SectionRow[]) {
      sections[row.section_key] = row.content;
    }

    return {
      slug: page.slug,
      title: page.title,
      sections,
      updated_at:
        page.updated_at instanceof Date
          ? page.updated_at.toISOString()
          : page.updated_at
          ? String(page.updated_at)
          : null,
    };
  }

  async updatePageBySlug(
    slug: string,
    payload: UpdatePageContentRequest
  ): Promise<PageContentResponse> {
    this.assertSlug(slug);

    if (!payload.sections || typeof payload.sections !== 'object') {
      throw new BadRequestException('sections is required');
    }

    const page = await this.ensurePageBySlug(slug);

    if (payload.title && payload.title.trim()) {
      await this.queryEngine.executeSql`
        UPDATE public.pages
        SET title = ${payload.title.trim()}, updated_at = NOW()
        WHERE id = ${page.id}
      `;
    } else {
      await this.queryEngine.executeSql`
        UPDATE public.pages
        SET updated_at = NOW()
        WHERE id = ${page.id}
      `;
    }

    const entries = Object.entries(payload.sections);
    let sortOrder = 0;
    for (const [sectionKey, content] of entries) {
      if (!sectionKey || typeof sectionKey !== 'string') {
        continue;
      }
      sortOrder += 1;
      const contentJson = JSON.stringify(content ?? {});
      await this.queryEngine.executeSql`
        INSERT INTO public.page_sections (page_id, section_key, content, sort_order)
        VALUES (${page.id}, ${sectionKey}, ${contentJson}::jsonb, ${sortOrder})
        ON CONFLICT (page_id, section_key)
        DO UPDATE SET
          content = EXCLUDED.content,
          sort_order = EXCLUDED.sort_order
      `;
    }

    return this.getPageBySlug(slug);
  }

  private assertSlug(slug: string) {
    if (!slug || !isCmsPageSlug(slug) || !ALLOWED_SLUGS.has(slug)) {
      throw new BadRequestException(`Unsupported page slug: ${slug}`);
    }
  }

  private async ensurePageBySlug(slug: string): Promise<PageRow> {
    const pageResult = await this.queryEngine.executeSql`
      SELECT id, slug, title, updated_at
      FROM public.pages
      WHERE slug = ${slug}
      LIMIT 1
    `;

    const existingPage = pageResult.rows[0] as PageRow | undefined;
    if (existingPage) {
      return existingPage;
    }

    const pageDefinition = getCmsPage(slug);
    if (!pageDefinition) {
      throw new BadRequestException(`Unsupported page slug: ${slug}`);
    }

    const insertResult = await this.queryEngine.executeSql`
      INSERT INTO public.pages (slug, title)
      VALUES (${pageDefinition.slug}, ${pageDefinition.title})
      ON CONFLICT (slug) DO UPDATE
      SET title = EXCLUDED.title
      RETURNING id, slug, title, updated_at
    `;

    return insertResult.rows[0] as PageRow;
  }
}
